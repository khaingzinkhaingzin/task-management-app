const express = require("express");
const TaskController = require("../controllers/TaskController");
const {
  validate,
  createTaskValidator,
  updateTaskValidator,
} = require("../validators/schema");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

// All task routes require authentication
router.use(verifyToken);

// Task CRUD operations
router.post("/", validate(createTaskValidator), TaskController.createTask);
router.get("/", TaskController.getTasks);
router.get("/statistics", TaskController.getStatistics);
router.get("/due-soon", TaskController.getDueSoon);
router.get("/:taskId", TaskController.getTaskById);
router.put(
  "/:taskId",
  validate(updateTaskValidator),
  TaskController.updateTask,
);
router.delete("/:taskId", TaskController.deleteTask);

module.exports = router;
