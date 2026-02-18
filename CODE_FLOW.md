# Code Flow & Request Journey

This guide showing how a request flows through the application.

## 🔄 Complete Request Journey

### Example: Login Request

```
1. CLIENT REQUEST
   ↓
   POST /api/auth/login
   {
     "email": "user@example.com",
     "password": "password123"
   }

2. SERVER RECEIVES
   ↓
   app.use(express.json())  → Parses JSON body
   app.use(cors())          → Handles CORS
   app.use(helmet())        → Adds security headers
   app.use(rateLimiter)     → Checks rate limit

3. ROUTING
   ↓
   router.post('/login', validate(loginValidator), AuthController.login)

4. VALIDATION MIDDLEWARE
   ↓
   schema.validate(req.body)
   ✓ Email is valid format
   ✓ Password is provided
   → req.validatedData = validated data

5. CONTROLLER (AuthController.login)
   ↓
   ├─ Get validated data from request
   ├─ Call UserModel.findByEmail(email)
   ├─ Compare password using bcryptjs
   ├─ Generate JWT token
   └─ Return response with token

6. MODEL (UserModel.findByEmail)
   ↓
   SELECT * FROM users WHERE email = ?
   ↓
   Database returns user record

7. BCRYPTJS COMPARISON
   ↓
   Compares input password with stored hash
   ↓
   Returns true/false

8. JWT GENERATION
   ↓
   jwt.sign({ userId, email }, SECRET)
   ↓
   Returns token string

9. RESPONSE
   ↓
   HTTP 200 OK
   {
     "success": true,
     "message": "Login successful",
     "data": {
       "token": "eyJhbGc...",
       "user": {...}
     }
   }

10. CLIENT RECEIVES
    ↓
    Stores token in local storage
    Uses for authenticated requests:
    Authorization: Bearer <token>
```

## 🎯 Request Lifecycle Diagram

```
Request Entry Point
        ↓
┌───────────────────────────────────────────┐
│        MIDDLEWARE STACK (server.js)       │
├───────────────────────────────────────────┤
│  1. helmet()                 [Security]   │
│  2. cors()                   [CORS]       │
│  3. express.json()           [Parsing]    │
│  4. morgan()                 [Logging]    │
│  5. rateLimit()              [Throttling] │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│     ROUTING (src/routes/index.js)         │
├───────────────────────────────────────────┤
│  Match URL pattern                        │
│  Route to appropriate router              │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│  ROUTE HANDLER (e.g., authRoutes.js)      │
├───────────────────────────────────────────┤
│  Apply route-specific middleware:         │
│  1. validate(schema)    [Validation]      │
│  2. verifyToken         [Authentication]  │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│    CONTROLLER (e.g., AuthController)      │
├───────────────────────────────────────────┤
│  1. Extract request data                  │
│  2. Perform business logic                │
│  3. Call model methods                    │
│  4. Format response                       │
│  5. Send HTTP response                    │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│      MODEL (e.g., UserModel)              │
├───────────────────────────────────────────┤
│  1. Execute database queries              │
│  2. Return raw data                       │
└───────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────┐
│        DATABASE (MySQL)                   │
├───────────────────────────────────────────┤
│  1. Receive query                         │
│  2. Execute SQL                           │
│  3. Return results                        │
└───────────────────────────────────────────┘
        ↓
   [Data flows back up]
        ↓
┌───────────────────────────────────────────┐
│   ERROR HANDLER (errorHandler.js)         │
│   [Only if error occurred]                │
├───────────────────────────────────────────┤
│  1. Log error                             │
│  2. Determine status code                 │
│  3. Format error response                 │
└───────────────────────────────────────────┘
        ↓
    Response to Client
```

## 📝 Detailed Flow Examples

### Example 1: Create Task

```javascript
// 1. REQUEST
POST /api/tasks
Authorization: Bearer <token>
{
  "title": "Learn Node.js",
  "priority": "high"
}

// 2. SERVER PROCESSING

// 2.1 Middleware
↓ helmet() - Add security headers
↓ cors() - Allow cross-origin
↓ express.json() - Parse JSON
↓ morgan() - Log request
↓ rateLimit() - Check rate limit

// 2.2 Routing
↓ Match: POST /api/tasks
↓ Go to: taskRoutes.js

// 2.3 Route Middleware
↓ validate(createTaskValidator) - Check input
  ✓ title is string, min 3 chars
  ✓ priority is valid enum
  Pass validation
↓ verifyToken - Check JWT
  ✓ Token is valid
  ✓ Extract userId

// 2.4 Controller (TaskController.createTask)
const userId = req.user.userId
const { title, priority } = req.validatedData

// 2.4 Call Model
await TaskModel.create({
  userId,
  title,
  priority,
  ...
})

// 2.5 Model (TaskModel.create)
INSERT INTO tasks (user_id, title, priority, ...)
VALUES (1, 'Learn Node.js', 'high', ...)

// 2.6 Database
Execute SQL → Return insertId

// 3. RESPONSE
←─ With insertId = 5
←─ Format response
←─ Send to client

// 4. CLIENT RECEIVES
HTTP 201 CREATED
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 5,
    "userId": 1,
    "title": "Learn Node.js",
    "priority": "high",
    ...
  }
}
```

### Example 2: Unauthorized Access

```javascript
// 1. REQUEST
GET /api/tasks
[NO Authorization HEADER]

// 2. ROUTING
↓ Go to taskRoutes.js

// 3. MIDDLEWARE
↓ verifyToken
  ✗ No token in header
  → Throw error

// 4. ERROR HANDLER
↓ Catch error
↓ Status 401
↓ Message: "Invalid or expired token"

// 5. RESPONSE
HTTP 401 UNAUTHORIZED
{
  "success": false,
  "message": "Invalid or expired token"
}
```

### Example 3: Validation Error

```javascript
// 1. REQUEST (BAD INPUT)
POST /api/auth/register
{
  "firstName": "J",  // Too short (min 2)
  "lastName": "Doe",
  "email": "invalid-email",  // Invalid format
  "password": "pass"  // Too short (min 6)
}

// 2. VALIDATION MIDDLEWARE
schema.validate(req.body)
↓ firstName: ✗ Length too short
↓ email: ✗ Invalid format
↓ password: ✗ Too short
↓ Validation fails

// 3. VALIDATION MIDDLEWARE RESPONSE
↓ Extract error details
↓ Format error messages

// 4. RESPONSE
HTTP 400 BAD REQUEST
{
  "success": false,
  "message": "Validation error",
  "errors": "firstName must be at least 2 characters long, email must be a valid email, password must be at least 6 characters long"
}
```

## 🔐 Authentication Flow

```
User Registration
        ↓
Input: email, password
        ↓
Check if email exists? → YES → Error: Email already registered
        ↓ NO
Hash password (bcryptjs)
        ↓
Store in database
        ↓
Success: User registered

────────────────────────────────

User Login
        ↓
Input: email, password
        ↓
Find user by email in database
        ↓
User exists? → NO → Error: Invalid credentials
        ↓ YES
Compare input password with stored hash
        ↓
Match? → NO → Error: Invalid credentials
  ↓ YES
Generate JWT token
        ↓
Return token to client
        ↓
Success: Login complete

────────────────────────────────

Protected Request
        ↓
Client sends request
Include: Authorization: Bearer <token>
        ↓
Server receives request
Extract token from header
        ↓
Verify token with JWT_SECRET
        ↓
Token valid? → NO → Error: Invalid token
        ↓ YES
Extract userId from token
        ↓
Attach userId to request: req.user.userId
        ↓
Pass to controller
        ↓
Controller uses userId for operations
```

## 🗄️ Database Interaction Flow

```
Controller
    ↓
Call Model Method (e.g., UserModel.create)
    ↓
Model Method
├─ Build SQL query with ? placeholders
├─ Get pooled connection from database.js
├─ Execute query with parameters
├─ MySQL prevents SQL injection
├─ Receive results
└─ Return results to controller
    ↓
Database.js
├─ Maintains connection pool
├─ Reuses connections for performance
├─ Handles connection errors
└─ Provides .execute() method
    ↓
MySQL Server
├─ Receives parameterized query
├─ Executes SQL safely
├─ Returns results
└─ Connection returned to pool
    ↓
Back to Controller
├─ Process results
├─ Format response
└─ Send to client
```

## 🔄 Error Handling Flow

```
Any Operation
    ↓
try {
  // Do something
} catch (error) {
  next(error)  ← Pass error to error handler
}
    ↓
Error Handler Middleware
├─ Log error
├─ Check error.statusCode
├─ Default to 500 if not set
├─ Format error message
├─ If development: include stack trace
└─ Send error response
    ↓
Client Receives
{
  "success": false,
  "message": "Error description",
  "stack": "..." (development only)
}
```

## 📊 Data Flow Through Layers

```
User Input (JSON)
    ↓ express.json()
req.body
    ↓ validate(schema)
req.validatedData
    ↓ pass to controller
Controller receives validated data
    ↓ controller processes
Controller calls Model
    ↓ model queries database
Database returns raw data
    ↓ back to controller
Controller formats response
    ↓ formatResponse()
res.json()
    ↓
Client receives JSON
```

## 🎯 Key Connection Points

### Routes to Controllers

```javascript
// routes/authRoutes.js
router.post('/login', validate(loginValidator), AuthController.login)
          ↓                                      ↓
       Path                              Method name
                                         in AuthController
```

### Controllers to Models

```javascript
// controllers/AuthController.js
const user = await UserModel.findByEmail(email)
             ↓                   ↓
          Call             Model method
```

### Models to Database

```javascript
// models/UserModel.js
const [rows] = await pool.execute(
  'SELECT * FROM users WHERE email = ?',
  [email]
)
↓
Database connection pool executes query safely
```

## 💡 Important Points

1. **Separation of Concerns**
   - Routes: Define endpoints only
   - Controllers: Business logic
   - Models: Database operations

2. **Error Handling**
   - All errors caught with try/catch
   - Passed to error handler middleware
   - Consistent error response format

3. **Security**
   - Parameterized queries prevent SQL injection
   - Password hashing in controller
   - Token verification in middleware

4. **Performance**
   - Connection pooling reuses connections
   - Middleware processes efficiently
   - Indexes speed up queries

---

**Understanding this flow is key to mastering Node.js APIs!** 🎓
