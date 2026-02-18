const Joi = require("joi");

// Auth Validators
const registerValidator = Joi.object({
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
});

const loginValidator = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Task Validators
const createTaskValidator = Joi.object({
  title: Joi.string().min(3).max(255).required(),
  description: Joi.string().max(1000).allow(""),
  priority: Joi.string()
    .valid("low", "medium", "high", "urgent")
    .default("medium"),
  status: Joi.string()
    .valid("pending", "in_progress", "completed", "archived")
    .default("pending"),
  dueDate: Joi.date().iso(),
});

const updateTaskValidator = Joi.object({
  title: Joi.string().min(3).max(255),
  description: Joi.string().max(1000).allow(""),
  priority: Joi.string().valid("low", "medium", "high", "urgent"),
  status: Joi.string().valid("pending", "in_progress", "completed", "archived"),
  dueDate: Joi.date().iso(),
}).min(1);

// Validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const messages = error.details.map((detail) => detail.message).join(", ");
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: messages,
      });
    }

    req.validatedData = value;
    next();
  };
};

module.exports = {
  registerValidator,
  loginValidator,
  createTaskValidator,
  updateTaskValidator,
  validate,
};
