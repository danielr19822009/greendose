const { pool } = require('../config/database');

class Order {
  static generateOrderNumber() {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${timestamp}-${random}`;
  }

  static async create({ client_id, delivery_address, delivery_date, delivery_schedule, notes, items }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const order_number = this.generateOrderNumber();
      let total_amount = 0;

      for (const item of items) {
        total_amount += item.quantity * item.unit_price;
      }

      const [orderResult] = await connection.execute(
        'INSERT INTO orders (order_number, client_id, delivery_address, delivery_date, delivery_schedule, total_amount, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [order_number, client_id, delivery_address, delivery_date, delivery_schedule, total_amount, notes]
      );

      const order_id = orderResult.insertId;

      for (const item of items) {
        const subtotal = item.quantity * item.unit_price;
        await connection.execute(
          'INSERT INTO order_items (order_id, medication_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
          [order_id, item.medication_id, item.quantity, item.unit_price, subtotal]
        );
      }

      await connection.execute(
        'INSERT INTO order_status_history (order_id, status, changed_by, notes) VALUES (?, ?, ?, ?)',
        [order_id, 'pending', client_id, 'Order created']
      );

      await connection.commit();
      return order_id;
    } catch (error) {
      await connection.rollback();
      console.error('Order.create error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async findById(id) {
    const [orders] = await pool.execute(
      `SELECT o.*, u.name as client_name, u.phone as client_phone, u.cedula as client_cedula,
              op.name as operator_name, op.phone as operator_phone
       FROM orders o
       LEFT JOIN users u ON o.client_id = u.id
       LEFT JOIN users op ON o.operator_id = op.id
       WHERE o.id = ?`,
      [id]
    );

    if (orders.length === 0) return null;

    const [items] = await pool.execute(
      `SELECT oi.*, m.name as medication_name, m.dosage
       FROM order_items oi
       JOIN medications m ON oi.medication_id = m.id
       WHERE oi.order_id = ?`,
      [id]
    );

    return { ...orders[0], items };
  }

  static async findByClientId(client_id) {
    const [rows] = await pool.execute(
      `SELECT o.*, u.name as client_name
       FROM orders o
       LEFT JOIN users u ON o.client_id = u.id
       WHERE o.client_id = ?
       ORDER BY o.created_at DESC`,
      [client_id]
    );
    return rows;
  }

  static async findByOperatorId(operator_id) {
    const [rows] = await pool.execute(
      `SELECT o.*, u.name as client_name, u.phone as client_phone, u.address as client_address
       FROM orders o
       LEFT JOIN users u ON o.client_id = u.id
       WHERE o.operator_id = ?
       ORDER BY o.created_at DESC`,
      [operator_id]
    );
    return rows;
  }

  static async findAll(filters = {}) {
    let query = `SELECT o.*, u.name as client_name, op.name as operator_name
                 FROM orders o
                 LEFT JOIN users u ON o.client_id = u.id
                 LEFT JOIN users op ON o.operator_id = op.id
                 WHERE 1=1`;
    const params = [];

    if (filters.status) {
      query += ' AND o.status = ?';
      params.push(filters.status);
    }
    if (filters.client_id) {
      query += ' AND o.client_id = ?';
      params.push(filters.client_id);
    }
    if (filters.operator_id) {
      query += ' AND o.operator_id = ?';
      params.push(filters.operator_id);
    }

    query += ' ORDER BY o.created_at DESC';

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async updateStatus(id, status, changed_by, notes = '') {
    await pool.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );

    await pool.execute(
      'INSERT INTO order_status_history (order_id, status, changed_by, notes) VALUES (?, ?, ?, ?)',
      [id, status, changed_by, notes]
    );
  }

  static async assignOperator(order_id, operator_id) {
    await pool.execute(
      'UPDATE orders SET operator_id = ?, status = ? WHERE id = ?',
      [operator_id, 'assigned', order_id]
    );

    await pool.execute(
      'INSERT INTO order_status_history (order_id, status, changed_by, notes) VALUES (?, ?, ?, ?)',
      [order_id, 'assigned', operator_id, 'Order assigned to operator']
    );
  }
}

module.exports = Order;
