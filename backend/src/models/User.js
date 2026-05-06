const { pool } = require('../config/database');

class User {
  static async create({ cedula, name, email, phone, address, role = 'client' }) {
    const [result] = await pool.execute(
      'INSERT INTO users (cedula, name, email, phone, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      [cedula, name, email, phone, address, role]
    );
    return result.insertId;
  }

  static async findByCedula(cedula) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE cedula = ? AND active = TRUE', [cedula]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  static async findByRole(role) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE role = ? AND active = TRUE', [role]);
    return rows;
  }

  static async update(id, { name, email, phone, address }) {
    await pool.execute(
      'UPDATE users SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
      [name, email, phone, address, id]
    );
  }

  static async delete(id) {
    await pool.execute('UPDATE users SET active = FALSE WHERE id = ?', [id]);
  }
}

module.exports = User;
