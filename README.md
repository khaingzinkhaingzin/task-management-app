# Task Management API

A professional, production-ready Task Management API built with Node.js, Express.js, and MySQL.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Best Practices Implemented](#best-practices-implemented)

## ✨ Features

- ✅ User Authentication & Authorization (JWT)
- ✅ CRUD Operations for Tasks
- ✅ Task Filtering by Status and Priority
- ✅ Task Statistics and Dashboard
- ✅ Input Validation with Joi
- ✅ Password Hashing with bcryptjs
- ✅ MySQL Connection Pooling
- ✅ Error Handling & Logging
- ✅ CORS Support
- ✅ Rate Limiting
- ✅ Security Headers with Helmet
- ✅ Request Logging with Morgan
- ✅ Environment Configuration

## 🛠 Tech Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MySQL2/Promise** - Database driver
- **JWT** - Token-based authentication
- **bcryptjs** - Password hashing
- **Joi** - Schema validation
- **Helmet** - Security headers
- **CORS** - Cross-Origin Resource Sharing
- **Morgan** - HTTP request logger
- **Express Rate Limit** - API rate limiting
- **Dotenv** - Environment variable management

## 📁 Project Structure

```
task-management-app/
├── src/
│   ├── config/              # Configuration files
│   │   ├── database.js      # Database connection & pooling
│   │   └── constants.js     # App-wide constants
│   │
│   ├── controllers/         # Business logic layers
│   │   ├── AuthController.js
│   │   └── TaskController.js
│   │
│   ├── models/              # Data models & database queries
│   │   ├── UserModel.js
│   │   └── TaskModel.js
│   │
│   ├── routes/              # API route definitions
│   │   ├── index.js
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   │
│   ├── middleware/          # Custom middleware
│   │   ├── auth.js          # JWT verification
│   │   └── errorHandler.js  # Global error handling
│   │
│   ├── validators/          # Input validation schemas
│   │   └── schema.js
│   │
│   └── utils/               # Helper functions
│       └── helpers.js
│
├── database/
│   └── init.js              # Database initialization script
│
├── server.js                # Express app setup & server start
├── package.json
├── .env                     # Environment variables
├── .gitignore
└── README.md
```

## 🚀 Installation

1. **Clone and navigate to project:**

```bash
cd task-management-app
```

2. **Install dependencies:**

```bash
npm install
```

3. **Setup environment variables:**

```bash
cp .env.example .env  # if available, or create your own
```

Edit `.env` with your configuration:

```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=task_management_db
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
```

## 🗄️ Database Setup

1. **Ensure MySQL is running** on your system

2. **Initialize the database:**

```bash
npm run init-db
# or
node database/init.js
```

This will:

- Create the database
- Create the `users` table
- Create the `tasks` table
- Setup proper indexes

## ▶️ Running the Application

**Production Mode:**

```bash
npm start
```

**Development Mode (with auto-reload):**

```bash
npm run dev
```

Server starts on `http://localhost:5000`

## 🔌 API Endpoints

### Authentication Routes

#### Register User

```
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}

Response: 201 Created
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  }
}
```

#### Login User

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGc...",
    "user": {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com"
    }
  }
}
```

#### Get Profile

```
GET /api/auth/profile
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

#### Update Profile

```
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith",
  "email": "john.smith@example.com"
}

Response: 200 OK
{
  "success": true,
  "message": "Profile updated successfully"
}
```

### Task Routes (All require authentication)

#### Create Task

```
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the API development",
  "priority": "high",
  "status": "in_progress",
  "dueDate": "2024-02-28"
}

Response: 201 Created
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "userId": 1,
    "title": "Complete project",
    ...
  }
}
```

#### Get All Tasks

```
GET /api/tasks?status=pending&priority=high&limit=10&offset=0
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "title": "Complete project",
      "description": "Finish the API development",
      "priority": "high",
      "status": "in_progress",
      "due_date": "2024-02-28T00:00:00Z",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### Get Task by ID

```
GET /api/tasks/1
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 1,
    "title": "Complete project",
    ...
  }
}
```

#### Update Task

```
PUT /api/tasks/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "completed",
  "priority": "low"
}

Response: 200 OK
{
  "success": true,
  "message": "Task updated successfully"
}
```

#### Delete Task

```
DELETE /api/tasks/1
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Task deleted successfully"
}
```

#### Get Task Statistics

```
GET /api/tasks/statistics
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "pending": 5,
    "in_progress": 3,
    "completed": 15,
    "archived": 2
  }
}
```

#### Get Due Soon Tasks

```
GET /api/tasks/due-soon?days=7
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Complete project",
      "due_date": "2024-01-20T00:00:00Z",
      ...
    }
  ]
}
```

## 📚 Best Practices Implemented

### 1. **Architecture**

- MVC (Model-View-Controller) pattern
- Separation of concerns
- Clean code organization

### 2. **Security**

- JWT token-based authentication
- Password hashing with bcryptjs
- Security headers with Helmet
- Rate limiting
- CORS configuration
- Input validation & sanitization

### 3. **Database**

- Connection pooling for performance
- Prepared statements (parameterized queries) to prevent SQL injection
- Proper indexes for fast queries
- Foreign key relationships
- Cascading deletes

### 4. **Error Handling**

- Global error handler middleware
- Custom error messages
- Proper HTTP status codes
- Validation error details

### 5. **Code Quality**

- Consistent naming conventions
- Meaningful variable names
- Comments for complex logic
- Modular code structure

### 6. **Logging**

- Morgan for HTTP request logging
- Console logs for important events
- Environment-based logging

### 7. **Environment Management**

- Dotenv for configuration
- Different settings for dev/prod
- Sensitive data not in version control

### 8. **API Design**

- RESTful API principles
- Consistent response format
- Proper HTTP methods
- Meaningful status codes
- Query parameters for filtering

## 🔐 Security Considerations

1. **Change JWT_SECRET** in production to a strong, random value
2. **Use HTTPS** in production
3. **Implement rate limiting** per endpoint if needed
4. **Add input sanitization** for sensitive operations
5. **Use environment-specific configurations**
6. **Never commit .env** file
7. **Keep dependencies updated**
8. **Implement request validation** on all endpoints

## 📝 Database Schema

### Users Table

```sql
- id (PK)
- first_name
- last_name
- email (UNIQUE)
- password_hash
- created_at
- updated_at
```

### Tasks Table

```sql
- id (PK)
- user_id (FK)
- title
- description
- priority (enum: low, medium, high, urgent)
- status (enum: pending, in_progress, completed, archived)
- due_date
- created_at
- updated_at
```

## 🤝 Contributing

Feel free to fork, modify, and improve this project!

## 📄 License

MIT License - feel free to use this project as a learning resource.

---

**Happy Coding! 🚀**
