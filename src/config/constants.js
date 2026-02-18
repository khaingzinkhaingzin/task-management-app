// App Constants
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

const TASK_STATUS = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  ARCHIVED: "archived",
};

const PRIORITY_LEVELS = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
};

const MESSAGES = {
  // Success Messages
  LOGIN_SUCCESS: "Login successful",
  REGISTER_SUCCESS: "User registered successfully",
  TASK_CREATED: "Task created successfully",
  TASK_UPDATED: "Task updated successfully",
  TASK_DELETED: "Task deleted successfully",
  PROFILE_UPDATED: "Profile updated successfully",

  // Error Messages
  INVALID_CREDENTIALS: "Invalid email or password",
  EMAIL_ALREADY_EXISTS: "Email already registered",
  USER_NOT_FOUND: "User not found",
  TASK_NOT_FOUND: "Task not found",
  UNAUTHORIZED_ACCESS: "You are not authorized to access this resource",
  INVALID_TOKEN: "Invalid or expired token",
  INTERNAL_ERROR: "Internal server error",
  VALIDATION_ERROR: "Validation error",
};

module.exports = {
  HTTP_STATUS,
  TASK_STATUS,
  PRIORITY_LEVELS,
  MESSAGES,
};
