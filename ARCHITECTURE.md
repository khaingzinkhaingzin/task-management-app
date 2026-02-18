# Architecture & Best Practices Guide

This document explains the architecture and best practices implemented in the Task Management API.

## 🏛️ Architecture Overview

### MVC Pattern (Model-View-Controller)

Our application follows the MVC architectural pattern:

```
Request → Router → Controller → Model → Database
                      ↓
                  Response
```

#### **Models** (`src/models/`)

- Contain database query logic
- One model per entity (UserModel, TaskModel)
- Pure data layer - no business logic
- Methods return raw database results

```javascript
// Example: UserModel
class UserModel {
  static async create(userData) {
    /* ... */
  }
  static async findByEmail(email) {
    /* ... */
  }
}
```

#### **Controllers** (`src/controllers/`)

- Handle HTTP requests and responses
- Implement business logic
- Validate data and handle errors
- Call models for data operations
- Format responses

```javascript
// Example: AuthController
class AuthController {
  static async register(req, res, next) {
    // Validate input
    // Check if user exists
    // Hash password
    // Create user
    // Return response
  }
}
```

#### **Routes** (`src/routes/`)

- Define HTTP endpoints
- Map URLs to controllers
- Attach middleware for specific routes
- Validate request data

```javascript
// Example route with validation
router.post(
  "/register",
  validate(registerValidator), // Validate input
  AuthController.register, // Handle request
);
```

### Middleware Pipeline

```
Request
  ↓
Security (Helmet, CORS)
  ↓
Rate Limiting
  ↓
Body Parsing
  ↓
Logging (Morgan)
  ↓
Route Handler
  ↓
Error Handler
  ↓
Response
```

## 🔐 Security Best Practices

### 1. **Authentication with JWT**

```javascript
// Generate token on login
const token = generateToken(user.id, user.email);

// Verify token on protected routes
router.get("/profile", verifyToken, controller.getProfile);
```

**Why JWT?**

- Stateless authentication
- No server-side session storage needed
- Scalable for microservices
- Works great with SPAs

### 2. **Password Security**

```javascript
// Hash password before storing
const passwordHash = await hashPassword(password);

// Compare during login
const isValid = await comparePassword(inputPassword, hash);
```

**Why bcryptjs?**

- Slow hashing algorithm (prevents brute force)
- Automatic salting
- Configurable work factor

### 3. **Input Validation**

```javascript
// Define schema with Joi
const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

// Validate before processing
const { value, error } = schema.validate(req.body);
```

**Why validate?**

- Prevent invalid data in database
- Security against injection attacks
- Better error messages
- API contract enforcement

### 4. **SQL Injection Prevention**

```javascript
// ✅ SAFE - Parameterized queries
const [rows] = await pool.execute(
  "SELECT * FROM users WHERE email = ?",
  [email], // Parameter separated from query
);

// ❌ UNSAFE - String concatenation
const query = `SELECT * FROM users WHERE email = '${email}'`;
```

### 5. **CORS Configuration**

```javascript
// Allow specific origins
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
  }),
);
```

### 6. **Rate Limiting**

```javascript
// Prevent brute force attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
});
app.use(limiter);
```

### 7. **Security Headers**

```javascript
// Helmet adds various HTTP headers for protection
app.use(helmet());
```

## 📊 Database Design Principles

### 1. **Connection Pooling**

```javascript
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  connectionLimit: 10, // Max connections
  waitForConnections: true,
  queueLimit: 0, // Max connections to queue
});
```

**Benefits:**

- Reuse connections (expensive to create)
- Better performance
- Handle concurrent requests

### 2. **Proper Indexing**

```sql
-- Speed up searches
INDEX idx_email (email)
INDEX idx_user_id (user_id)
INDEX idx_status (status)
```

**When to index:**

- Foreign keys
- Frequently searched columns
- Sort columns

### 3. **Data Integrity**

```sql
-- Foreign key ensures data consistency
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE

-- Cascading delete removes related tasks when user is deleted
```

### 4. **Timestamps**

```sql
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
updated_at TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```

**Always track:**

- When was record created?
- When was it last modified?
- Useful for auditing

## 🎯 SOLID Principles

### S - Single Responsibility

```javascript
// ✅ Model only handles data
UserModel.create(data)

// ✅ Controller handles business logic
AuthController.register(req, res)

// ✅ Route handles HTTP mapping
router.post('/register', ...)
```

### O - Open/Closed

- Models are open for extension (add methods)
- Controllers closed for modification

### L - Liskov Substitution

- Models follow same interface
- Easy to swap implementations

### I - Interface Segregation

- Validators separate from models
- Middleware focused on single task

### D - Dependency Injection

- Pass dependencies rather than hardcoding
- Database passed to models, not imported inside

## 💡 Code Organization Principles

### 1. **DRY (Don't Repeat Yourself)**

```javascript
// ❌ BAD - Repeated validation
if (!email) return error();
if (!password) return error();

// ✅ GOOD - Use schema validator
const { error } = schema.validate(req.body);
if (error) return error();
```

### 2. **KISS (Keep It Simple, Stupid)**

```javascript
// ❌ Complex nested logic
if (user) { if (verified) { if (paid) { ... } } }

// ✅ Early returns
if (!user) return error('User not found');
if (!verified) return error('Not verified');
if (!paid) return error('Payment required');
// ... continue with main logic
```

### 3. **Convention over Configuration**

```javascript
// Model file named after entity: UserModel.js
// Methods follow pattern: create, findById, update, delete, getAll
// Routes follow RESTful convention: GET/POST/PUT/DELETE
```

## 📈 Error Handling Strategy

### Global Error Handler

```javascript
// All async errors caught and handled consistently
try {
  // ... logic
} catch (error) {
  next(error); // Pass to error handler
}

// Error handler middleware
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message,
  });
});
```

### HTTP Status Codes

- **200** - Success
- **201** - Created
- **400** - Bad request (validation error)
- **401** - Unauthorized (authentication required)
- **403** - Forbidden (authorization failed)
- **404** - Not found
- **500** - Server error

## 🚀 Performance Optimization

### 1. **Connection Pooling**

Reuse database connections instead of creating new ones each request.

### 2. **Indexes**

Speed up database queries on frequently searched columns.

### 3. **Pagination**

```javascript
router.get("/tasks", controller.getTasks);
// Use: ?limit=10&offset=20
```

### 4. **Selective Queries**

```javascript
// ❌ Get all columns
SELECT * FROM users

// ✅ Get only needed columns
SELECT id, first_name, email FROM users
```

### 5. **Caching** (Future Enhancement)

```javascript
// Cache frequently accessed data
const cache = new Map();
```

## 🧪 Testing Considerations

### Unit Tests

- Test individual functions
- Mock database
- Test validators

### Integration Tests

- Test controller + model
- Test database operations
- Test API endpoints

### Example Test Structure

```javascript
describe('AuthController', () => {
  describe('register', () => {
    it('should create a new user', () => { ... });
    it('should reject duplicate email', () => { ... });
  });
});
```

## 📋 API Response Format

### Success Response

```javascript
{
  "success": true,
  "message": "Operation successful",
  "data": { /* resource */ }
}
```

### Error Response

```javascript
{
  "success": false,
  "message": "Error description",
  "errors": "Detailed error info"  // Optional, for validation
}
```

**Benefits:**

- Consistent across all endpoints
- Easy to parse on frontend
- Clear success/failure indication
- Standard structure for error handling

## 📚 Learning Path

1. **Start with Routes** - Understand URL structure
2. **Learn Controllers** - See how requests are handled
3. **Study Models** - Understand database queries
4. **Review Middleware** - Learn request processing
5. **Explore Config** - Database connection, constants
6. **Understand Validators** - Input validation
7. **Check Helpers** - Utility functions

## 🔗 Additional Resources

### Concepts to Master

- RESTful API design
- HTTP status codes
- JWT authentication
- MySQL query optimization
- Middleware pattern
- MVC architecture

### Related Technologies

- Express.js documentation
- MySQL query guide
- JWT best practices
- Joi validation
- bcryptjs security

---

**These principles create a maintainable, secure, and scalable API!** 🎯
