const { pool } = require('../config/database');

class Notification {
  static async create({ user_id, title, message, type = 'info', related_order_id = null }) {
    const [result] = await pool.execute(
      'INSERT INTO notifications (user_id, title, message, type, related_order_id) VALUES (?, ?, ?, ?, ?)',
      [user_id, title, message, type, related_order_id]
    );
    return result.insertId;
  }

  static async findByUserId(user_id, limit = 50) {
    const [rows] = await pool.execute(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      [user_id, limit]
    );
    return rows;
  }

  static async markAsRead(id, user_id) {
    await pool.execute(
      'UPDATE notifications SET read_status = TRUE WHERE id = ? AND user_id = ?',
      [id, user_id]
    );
  }

  static async markAllAsRead(user_id) {
    await pool.execute(
      'UPDATE notifications SET read_status = TRUE WHERE user_id = ? AND read_status = FALSE',
      [user_id]
    );
  }

  static async getUnreadCount(user_id) {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read_status = FALSE',
      [user_id]
    );
    return rows[0].count;
  }

  static async notifyAdmins(title, message, type, related_order_id) {
    const [admins] = await pool.execute(
      'SELECT id FROM users WHERE role = ? AND active = TRUE',
      ['admin']
    );

    for (const admin of admins) {
      await this.create({
        user_id: admin.id,
        title,
        message,
        type,
        related_order_id
      });
    }
  }
}

module.exports = Notification;
