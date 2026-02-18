const TaskModel = require("../models/TaskModel");
const UserModel = require("../models/UserModel");
const { HTTP_STATUS, MESSAGES } = require("../config/constants");

class TaskController {
  // Create a new task
  static async createTask(req, res, next) {
    try {
      const userId = req.user.userId;
      const { title, description, priority, status, dueDate } =
        req.validatedData;

      const result = await TaskModel.create({
        userId,
        title,
        description,
        priority,
        status,
        dueDate,
      });

      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: MESSAGES.TASK_CREATED,
        data: {
          id: result.insertId,
          userId,
          title,
          description,
          priority,
          status,
          dueDate,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all tasks for a user
  static async getTasks(req, res, next) {
    try {
      const userId = req.user.userId;
      const { status, priority, limit = 10, offset = 0 } = req.query;

      const tasks = await TaskModel.getByUserId(
        userId,
        status,
        priority,
        parseInt(limit),
        parseInt(offset),
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get a specific task
  static async getTaskById(req, res, next) {
    try {
      const { taskId } = req.params;
      const userId = req.user.userId;

      const task = await TaskModel.getById(taskId);
      if (!task) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: MESSAGES.TASK_NOT_FOUND,
        });
      }

      // Verify ownership
      if (task.user_id !== userId) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: MESSAGES.UNAUTHORIZED_ACCESS,
        });
      }

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update a task
  static async updateTask(req, res, next) {
    try {
      const { taskId } = req.params;
      const userId = req.user.userId;

      const task = await TaskModel.getById(taskId);
      if (!task) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: MESSAGES.TASK_NOT_FOUND,
        });
      }

      // Verify ownership
      if (task.user_id !== userId) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: MESSAGES.UNAUTHORIZED_ACCESS,
        });
      }

      const { title, description, priority, status, dueDate } =
        req.validatedData;

      await TaskModel.update(taskId, {
        title,
        description,
        priority,
        status,
        dueDate,
      });

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: MESSAGES.TASK_UPDATED,
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete a task
  static async deleteTask(req, res, next) {
    try {
      const { taskId } = req.params;
      const userId = req.user.userId;

      const task = await TaskModel.getById(taskId);
      if (!task) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: MESSAGES.TASK_NOT_FOUND,
        });
      }

      // Verify ownership
      if (task.user_id !== userId) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          message: MESSAGES.UNAUTHORIZED_ACCESS,
        });
      }

      await TaskModel.delete(taskId);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: MESSAGES.TASK_DELETED,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get task statistics
  static async getStatistics(req, res, next) {
    try {
      const userId = req.user.userId;

      const stats = await TaskModel.getCountByStatus(userId);

      const formattedStats = {
        pending: 0,
        in_progress: 0,
        completed: 0,
        archived: 0,
      };

      stats.forEach((stat) => {
        formattedStats[stat.status] = stat.count;
      });

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: formattedStats,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get due soon tasks
  static async getDueSoon(req, res, next) {
    try {
      const userId = req.user.userId;
      const { days = 7 } = req.query;

      const tasks = await TaskModel.getDueSoon(userId, parseInt(days));

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TaskController;
