const pool = require("../config/database");

class TaskModel {
  // Create a new task
  static async create(taskData) {
    const { userId, title, description, priority, status, dueDate } = taskData;
    const query = `
      INSERT INTO tasks (user_id, title, description, priority, status, due_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.execute(query, [
      userId,
      title,
      description || null,
      priority || "medium",
      status || "pending",
      dueDate || null,
    ]);
    return result;
  }

  // Get all tasks for a user
  static async getByUserId(
    userId,
    status = null,
    priority = null,
    limit = 10,
    offset = 0,
  ) {
    let query = "SELECT * FROM tasks WHERE user_id = ?";
    const params = [userId];

    if (status) {
      query += " AND status = ?";
      params.push(status);
    }

    if (priority) {
      query += " AND priority = ?";
      params.push(priority);
    }

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    params.push(limit, offset);

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  // Get task by ID
  static async getById(taskId) {
    const query = "SELECT * FROM tasks WHERE id = ?";
    const [rows] = await pool.execute(query, [taskId]);
    return rows[0];
  }

  // Update task
  static async update(taskId, updateData) {
    const { title, description, priority, status, dueDate } = updateData;
    const updates = [];
    const values = [];

    if (title !== undefined) {
      updates.push("title = ?");
      values.push(title);
    }
    if (description !== undefined) {
      updates.push("description = ?");
      values.push(description);
    }
    if (priority !== undefined) {
      updates.push("priority = ?");
      values.push(priority);
    }
    if (status !== undefined) {
      updates.push("status = ?");
      values.push(status);
    }
    if (dueDate !== undefined) {
      updates.push("due_date = ?");
      values.push(dueDate);
    }

    if (updates.length === 0) return null;

    values.push(taskId);
    const query = `UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`;
    const [result] = await pool.execute(query, values);
    return result;
  }

  // Delete task
  static async delete(taskId) {
    const query = "DELETE FROM tasks WHERE id = ?";
    const [result] = await pool.execute(query, [taskId]);
    return result;
  }

  // Get task count by status
  static async getCountByStatus(userId) {
    const query = `
      SELECT status, COUNT(*) as count 
      FROM tasks 
      WHERE user_id = ? 
      GROUP BY status
    `;
    const [rows] = await pool.execute(query, [userId]);
    return rows;
  }

  // Get tasks due soon
  static async getDueSoon(userId, days = 7) {
    const query = `
      SELECT * FROM tasks 
      WHERE user_id = ? 
      AND status != 'completed'
      AND due_date IS NOT NULL
      AND due_date <= DATE_ADD(NOW(), INTERVAL ? DAY)
      ORDER BY due_date ASC
    `;
    const [rows] = await pool.execute(query, [userId, days]);
    return rows;
  }
}

module.exports = TaskModel;
