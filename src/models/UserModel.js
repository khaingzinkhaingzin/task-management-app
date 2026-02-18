const pool = require("../config/database");

class UserModel {
  // Create a new user
  static async create(userData) {
    const { firstName, lastName, email, passwordHash } = userData;
    const query = `
      INSERT INTO users (first_name, last_name, email, password_hash)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await pool.execute(query, [
      firstName,
      lastName,
      email,
      passwordHash,
    ]);
    return result;
  }

  // Find user by email
  static async findByEmail(email) {
    if (!email) {
      throw new Error("UserModel.findByEmail: email is required");
    }
    const query = "SELECT * FROM users WHERE email = ?";
    try {
      const [rows] = await pool.execute(query, [email]);
      return rows[0];
    } catch (err) {
      err.message = `UserModel.findByEmail database error: ${err.message}`;
      throw err;
    }
  }

  // Find user by ID
  static async findById(userId) {
    const query =
      "SELECT id, first_name, last_name, email, created_at FROM users WHERE id = ?";
    const [rows] = await pool.execute(query, [userId]);
    return rows[0];
  }

  // Get all users
  static async getAll(limit = 10, offset = 0) {
    const query = `
      SELECT id, first_name, last_name, email, created_at 
      FROM users 
      LIMIT ? OFFSET ?
    `;
    const [rows] = await pool.execute(query, [limit, offset]);
    return rows;
  }

  // Update user profile
  static async update(userId, updateData) {
    const { firstName, lastName, email } = updateData;
    const query = `
      UPDATE users 
      SET first_name = ?, last_name = ?, email = ?
      WHERE id = ?
    `;
    const [result] = await pool.execute(query, [
      firstName,
      lastName,
      email,
      userId,
    ]);
    return result;
  }

  // Delete user
  static async delete(userId) {
    const query = "DELETE FROM users WHERE id = ?";
    const [result] = await pool.execute(query, [userId]);
    return result;
  }

  // Check if email exists
  static async emailExists(email) {
    const query = "SELECT id FROM users WHERE email = ?";
    const [rows] = await pool.execute(query, [email]);
    return rows.length > 0;
  }
}

module.exports = UserModel;
