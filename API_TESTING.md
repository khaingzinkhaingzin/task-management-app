# API Testing Guide

Complete step-by-step testing examples using different tools.

## 📖 Table of Contents

1. [Testing with cURL](#testing-with-curl)
2. [Testing with Postman](#testing-with-postman)
3. [Testing with VS Code REST Client](#testing-with-vs-code-rest-client)
4. [Authentication Flow](#authentication-flow)
5. [Complete Test Scenarios](#complete-test-scenarios)

---

## Testing with cURL

cURL is a command-line tool for making HTTP requests.

### 1. Register a User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "password": "SecurePass123"
  }'
```

**Expected Response (201 Created):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com"
  }
}
```

### 2. Login User

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123"
  }'
```

**Expected Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com"
    }
  }
}
```

**Save the token for authenticated requests:**

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3. Get User Profile

```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Create a Task

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Complete API documentation",
    "description": "Write comprehensive API documentation for all endpoints",
    "priority": "high",
    "status": "in_progress",
    "dueDate": "2024-02-28"
  }'
```

### 5. Get All Tasks

```bash
# Simple - get all tasks
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $TOKEN"

# With filters
curl -X GET "http://localhost:5000/api/tasks?status=pending&priority=high&limit=10&offset=0" \
  -H "Authorization: Bearer $TOKEN"

# Get pending tasks only
curl -X GET "http://localhost:5000/api/tasks?status=pending" \
  -H "Authorization: Bearer $TOKEN"

# Get high priority tasks only
curl -X GET "http://localhost:5000/api/tasks?priority=high" \
  -H "Authorization: Bearer $TOKEN"
```

### 6. Get Single Task

```bash
curl -X GET http://localhost:5000/api/tasks/1 \
  -H "Authorization: Bearer $TOKEN"
```

### 7. Update a Task

```bash
curl -X PUT http://localhost:5000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "status": "completed",
    "priority": "low"
  }'
```

**Note:** You only need to send fields you want to update, not all fields.

### 8. Delete a Task

```bash
curl -X DELETE http://localhost:5000/api/tasks/1 \
  -H "Authorization: Bearer $TOKEN"
```

### 9. Get Task Statistics

```bash
curl -X GET http://localhost:5000/api/tasks/statistics \
  -H "Authorization: Bearer $TOKEN"
```

**Response:**

```json
{
  "success": true,
  "data": {
    "pending": 3,
    "in_progress": 2,
    "completed": 5,
    "archived": 0
  }
}
```

### 10. Get Due Soon Tasks

```bash
# Tasks due within 7 days (default)
curl -X GET http://localhost:5000/api/tasks/due-soon \
  -H "Authorization: Bearer $TOKEN"

# Tasks due within 30 days
curl -X GET "http://localhost:5000/api/tasks/due-soon?days=30" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Testing with Postman

### Setup

1. **Download Postman** from [https://www.postman.com/downloads/](https://www.postman.com/downloads/)
2. **Open Postman**
3. **Create a new workspace** (optional)

### Create Environment Variables

1. Click **Environments** (left sidebar)
2. Click **+** to create new environment
3. Name: `Task Management API`
4. Add variables:

| Key      | Value                 | Type    |
| -------- | --------------------- | ------- |
| base_url | http://localhost:5000 | default |
| token    | (empty)               | string  |

5. Click **Save**
6. Select environment from dropdown (top right)

### Register User

1. Create **new request** → POST
2. URL: `{{base_url}}/api/auth/register`
3. **Headers:**
   - Key: `Content-Type`
   - Value: `application/json`
4. **Body** (raw, JSON):

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "SecurePass123"
}
```

5. Click **Send**

### Login User

1. Create **new request** → POST
2. URL: `{{base_url}}/api/auth/login`
3. **Headers:**
   - Key: `Content-Type`
   - Value: `application/json`
4. **Body** (raw, JSON):

```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123"
}
```

5. Click **Send**
6. In response, copy the token
7. Go to **Environments** → `Task Management API`
8. Set `token` to the copied value
9. Click **Save**

### Create Task

1. Create **new request** → POST
2. URL: `{{base_url}}/api/tasks`
3. **Headers:**
   - Key: `Content-Type`
   - Value: `application/json`
   - Key: `Authorization`
   - Value: `Bearer {{token}}`
4. **Body** (raw, JSON):

```json
{
  "title": "Complete API documentation",
  "description": "Write comprehensive documentation",
  "priority": "high",
  "status": "in_progress",
  "dueDate": "2024-02-28"
}
```

5. Click **Send**

### Create a Collection

**To organize requests:**

1. Click **+** next to Collections
2. Name: `Task Management API`
3. Add folders:
   - Authentication
   - Tasks
   - Other
4. Drag requests into folders

---

## Testing with VS Code REST Client

### Install Extension

1. Open VS Code
2. Extensions → Search "REST Client"
3. Install by Huachao Mao

### Create Test File

Create file: `test.http` in project root

```http
@base = http://localhost:5000
@token =

### ==================== HEALTH CHECK ====================

### Health Check
GET {{base}}/health

### ==================== AUTHENTICATION ====================

### Register User
POST {{base}}/api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "SecurePass123"
}

### Login User
POST {{base}}/api/auth/login
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "password": "SecurePass123"
}

### Get Profile
GET {{base}}/api/auth/profile
Authorization: Bearer {{token}}

### Update Profile
PUT {{base}}/api/auth/profile
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "firstName": "Jonathan",
  "lastName": "Smith",
  "email": "jonathan.smith@example.com"
}

### ==================== TASKS ====================

### Create Task
POST {{base}}/api/tasks
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "title": "Complete API documentation",
  "description": "Write comprehensive documentation",
  "priority": "high",
  "status": "in_progress",
  "dueDate": "2024-02-28"
}

### Get All Tasks
GET {{base}}/api/tasks
Authorization: Bearer {{token}}

### Get Tasks with Filter
GET {{base}}/api/tasks?status=pending&priority=high
Authorization: Bearer {{token}}

### Get Single Task
GET {{base}}/api/tasks/1
Authorization: Bearer {{token}}

### Update Task
PUT {{base}}/api/tasks/1
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "status": "completed",
  "priority": "low"
}

### Delete Task
DELETE {{base}}/api/tasks/1
Authorization: Bearer {{token}}

### Get Task Statistics
GET {{base}}/api/tasks/statistics
Authorization: Bearer {{token}}

### Get Due Soon Tasks
GET {{base}}/api/tasks/due-soon?days=7
Authorization: Bearer {{token}}
```

### Usage

1. **Open test.http file**
2. **Update token variable:**
   - Run "Login User" request
   - Copy token from response
   - Paste in `@token = ` at top of file
3. **Click "Send Request"** above each request
4. **View responses** in side panel

---

## Authentication Flow

### Step 1: Register

```
User → POST /api/auth/register → Success → Receive user_id
```

### Step 2: Login

```
User → POST /api/auth/login → Success → Receive JWT token
```

### Step 3: Use Token

```
Token → Authorization Header → Access protected endpoints
```

### Token Expiration

- Default: 7 days
- After expiration: Login again to get new token

---

## Complete Test Scenarios

### Scenario 1: New User Creates Tasks

```bash
#!/bin/bash

# 1. Register user
echo "=== Registering User ==="
REGISTER=$(curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Alice",
    "lastName": "Johnson",
    "email": "alice@example.com",
    "password": "SecurePass123"
  }')

echo $REGISTER
echo ""

# 2. Login
echo "=== Logging In ==="
LOGIN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "SecurePass123"
  }')

echo $LOGIN

# Extract token (JSON parsing needed for production)
TOKEN="<your-token-here>"
echo ""

# 3. Create task
echo "=== Creating Task ==="
curl -s -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Setup project",
    "priority": "high",
    "status": "in_progress"
  }' | jq '.'
```

### Scenario 2: Error Handling

**Test validation:**

```bash
# Missing required field
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John"
  }'

# Response: 400 Bad Request with validation errors
```

**Test authorization:**

```bash
# Request without token
curl -X GET http://localhost:5000/api/tasks

# Response: 401 Unauthorized - "Invalid or expired token"
```

**Test not found:**

```bash
curl -X GET http://localhost:5000/api/tasks/999 \
  -H "Authorization: Bearer $TOKEN"

# Response: 404 Not Found - "Task not found"
```

### Scenario 3: Task Status Workflow

```bash
TOKEN="<your-token>"

# 1. Create task (pending)
echo "Creating task..."
TASK=$(curl -s -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Complex project",
    "priority": "high",
    "status": "pending"
  }')
echo $TASK

# Extract task ID
TASK_ID=1

# 2. Move to in_progress
echo "Starting task..."
curl -s -X PUT http://localhost:5000/api/tasks/$TASK_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "in_progress"}'

# 3. Get statistics
echo "Getting stats..."
curl -s -X GET http://localhost:5000/api/tasks/statistics \
  -H "Authorization: Bearer $TOKEN" | jq '.'

# 4. Complete task
echo "Completing task..."
curl -s -X PUT http://localhost:5000/api/tasks/$TASK_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "completed"}'

# 5. Get final statistics
curl -s -X GET http://localhost:5000/api/tasks/statistics \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

---

## Expected Status Codes

| Code | Meaning      | Example                     |
| ---- | ------------ | --------------------------- |
| 200  | OK           | Task retrieved successfully |
| 201  | Created      | Task created successfully   |
| 400  | Bad Request  | Invalid input data          |
| 401  | Unauthorized | Invalid or missing token    |
| 403  | Forbidden    | Not authorized to access    |
| 404  | Not Found    | Task doesn't exist          |
| 409  | Conflict     | Email already registered    |
| 500  | Server Error | Internal server error       |

---

## Tips for API Testing

1. **Always include Content-Type header** for POST/PUT requests
2. **Always include token** in Authorization header for protected routes
3. **Check response format** - status code + JSON body
4. **Save useful requests** as collections for reuse
5. **Test edge cases** - empty fields, invalid formats, missing auth
6. **Monitor server logs** - watch what happens server-side

---

**Happy Testing! 🧪**
