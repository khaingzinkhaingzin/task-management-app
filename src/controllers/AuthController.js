const UserModel = require("../models/UserModel");
const {
  hashPassword,
  comparePassword,
  generateToken,
  formatResponse,
} = require("../utils/helpers");
const { HTTP_STATUS, MESSAGES } = require("../config/constants");

class AuthController {
  static async register(req, res, next) {
    try {
      const { firstName, lastName, email, password } = req.validatedData;

      // Check if email already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          message: MESSAGES.EMAIL_ALREADY_EXISTS,
        });
      }

      // Hash password
      const passwordHash = await hashPassword(password);

      // Create user
      const result = await UserModel.create({
        firstName,
        lastName,
        email,
        passwordHash,
      });

      const user = {
        id: result.insertId,
        firstName,
        lastName,
        email,
      };

      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: MESSAGES.REGISTER_SUCCESS,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  // Login user
  static async login(req, res, next) {
    try {
      const { email, password } = req.validatedData;

      // Find user by email
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.INVALID_CREDENTIALS,
        });
      }

      // Compare password
      const isPasswordValid = await comparePassword(
        password,
        user.password_hash,
      );
      if (!isPasswordValid) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          message: MESSAGES.INVALID_CREDENTIALS,
        });
      }

      // Generate token
      const token = generateToken(user.id, user.email);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: MESSAGES.LOGIN_SUCCESS,
        data: {
          token,
          user: {
            id: user.id,
            firstName: user.first_name,
            lastName: user.last_name,
            email: user.email,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user profile
  static async getProfile(req, res, next) {
    try {
      const userId = req.user.userId;

      const user = await UserModel.findById(userId);
      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: MESSAGES.USER_NOT_FOUND,
        });
      }

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update user profile
  static async updateProfile(req, res, next) {
    try {
      const userId = req.user.userId;
      const { firstName, lastName, email } = req.body;

      // Validate that at least one field is provided
      if (!firstName && !lastName && !email) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: "At least one field is required for update",
        });
      }

      // Check if email exists (if being updated)
      if (email) {
        const existingUser = await UserModel.findByEmail(email);
        if (existingUser && existingUser.id !== userId) {
          return res.status(HTTP_STATUS.CONFLICT).json({
            success: false,
            message: MESSAGES.EMAIL_ALREADY_EXISTS,
          });
        }
      }

      const currentUser = await UserModel.findById(userId);
      const updateData = {
        firstName: firstName || currentUser.first_name,
        lastName: lastName || currentUser.last_name,
        email: email || currentUser.email,
      };

      await UserModel.update(userId, updateData);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: MESSAGES.PROFILE_UPDATED,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
