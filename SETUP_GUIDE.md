# Setup Guide for Task Management API

Complete step-by-step guide to get the application up and running.

## 📋 Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MySQL Server** (v5.7 or higher) - [Download](https://www.mysql.com/downloads/)
- **Git** (optional) - [Download](https://git-scm.com/)
- **Postman** or **VS Code REST Client** (for testing)

## ✅ Step 1: Verify Prerequisites

### Check Node.js and npm

```bash
node --version    # Should be v14 or higher
npm --version     # Should be v6 or higher
```

### Check MySQL

```bash
mysql --version   # Should show MySQL version
```

### Start MySQL Server

**macOS (if installed via Homebrew):**

```bash
brew services start mysql
```

**Windows:**

```bash
# MySQL usually starts automatically
# Or open Services and start MySQL80
```

**Linux:**

```bash
sudo service mysql start
```

## 🚀 Step 2: Project Setup

### 1. Navigate to project folder

```bash
cd /Users/user/Documents/learn-build-review/nodejs/task-management-app
```

### 2. Install dependencies

```bash
npm install
```

This installs all packages listed in package.json:

- express - Web framework
- mysql2 - Database driver
- bcryptjs - Password hashing
- jsonwebtoken - JWT tokens
- joi - Validation
- cors, helmet, morgan - Middleware
- nodemon - Development auto-reload
- dotenv - Environment variables

Wait for installation to complete (may take 1-2 minutes).

## 🔧 Step 3: Configure Environment

### 1. Review .env file

The `.env` file is already created with default values:

```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=task_management_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
CORS_ORIGIN=*
```

### 2. Update MySQL credentials

Edit `.env` and set your MySQL username and password:

```
DB_USER=root                    # Your MySQL username
DB_PASSWORD=your_password       # Your MySQL password
```

### 3. (Optional) Generate strong JWT_SECRET

For production, generate a strong random string:

```bash
# Generate random string
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then update `JWT_SECRET` in `.env`.

## 🗄️ Step 4: Initialize Database

### 1. Run database initialization

```bash
npm run init-db
```

This will:

- Connect to MySQL using credentials in .env
- Create the database if it doesn't exist
- Create users table
- Create tasks table
- Create indexes

**Expected output:**

```
✓ Database "task_management_db" created/exists
✓ Users table created/exists
✓ Tasks table created/exists

✅ Database initialization completed successfully!
```

### 2. Verify database tables

**Option A: Using MySQL CLI**

```bash
mysql -u root -p
# Enter password when prompted

USE task_management_db;
SHOW TABLES;

DESCRIBE users;
DESCRIBE tasks;

EXIT;
```

**Option B: Using MySQL Workbench**

- Open MySQL Workbench
- Connect to your MySQL server
- Navigate to task_management_db
- See users and tasks tables

## ▶️ Step 5: Start the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

**Expected output:**

```
╔════════════════════════════════════════════════════════╗
║  Task Management API Server                            ║
║  Server running on: http://localhost:5000              ║
║  Environment: development                              ║
╚════════════════════════════════════════════════════════╝
```

When you see this, the server is running!

## 🧪 Step 6: Test the API

### Option A: Using cURL (Terminal)

**Test health endpoint:**

```bash
curl http://localhost:5000/health
```

**Register a user:**

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Login:**

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Save the returned `token`.

**Get profile:**

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/auth/profile
```

### Option B: Using Postman

1. **Open Postman**
2. **Create new request**
3. **Test endpoints** (see API_TESTING.md for detailed examples)

### Option C: Using VS Code REST Client

1. **Install extension:** REST Client
2. **Create file:** `test.http`
3. **Add requests with comments**
4. **Click "Send Request" link**

Example `test.http`:

```http
@host = http://localhost:5000

### Health Check
GET {{host}}/health

### Register User
POST {{host}}/api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

## 🔍 How to Verify Everything Works

### 1. Server running?

Check for output without errors.

### 2. Database connected?

Check for "✓ Database connected successfully" in logs.

### 3. Health endpoint working?

```bash
curl http://localhost:5000/health
# Should return {"success":true,"message":"Server is running"}
```

### 4. Can register user?

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"User","email":"test@test.com","password":"test123"}'
# Should return {"success":true,"message":"User registered successfully",...}
```

### 5. Can login?

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
# Should return token
```

## ❌ Troubleshooting

### Error: "Cannot find module 'express'"

**Solution:**

```bash
npm install
```

### Error: "ECONNREFUSED" or "Cannot connect to database"

**Check:**

1. MySQL is running: `mysql --version`
2. Credentials in .env are correct
3. Database name is correct

**Fix:**

```bash
# Restart MySQL
brew services restart mysql  # macOS

# Verify connection
mysql -u root -p  # Enter password from .env
```

### Error: "Port 5000 already in use"

**Solution - Kill existing process:**

```bash
# Find process on port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or use different port in .env
PORT=5001
```

### Error: "JWT_SECRET is undefined"

**Solution:**

- Check .env file exists
- Verify JWT_SECRET is set
- Restart server with: `npm run dev`

### Error: "Validation error" on registration

**Check:**

- firstName and lastName are at least 2 characters
- Email is valid format
- Password is at least 6 characters
- All fields are provided

### Database already exists error

**Normal behavior** - init.js uses `CREATE DATABASE IF NOT EXISTS`, it won't overwrite.

To reset:

```bash
mysql -u root -p
DROP DATABASE task_management_db;
EXIT;

npm run init-db
```

## 📊 Project Structure Verification

After setup, verify this structure:

```
task-management-app/
├── src/
│   ├── config/         ✓ Configuration files
│   ├── controllers/    ✓ Business logic
│   ├── models/         ✓ Database queries
│   ├── routes/         ✓ API routes
│   ├── middleware/     ✓ Middleware
│   ├── validators/     ✓ Input validation
│   └── utils/          ✓ Helpers
├── database/
│   └── init.js         ✓ Database setup
├── server.js           ✓ Main server file
├── package.json        ✓ Dependencies
└── .env               ✓ Configuration
```

## 🎯 Next Steps

1. **Review the architecture** - Read [ARCHITECTURE.md](ARCHITECTURE.md)
2. **Test all endpoints** - See [API_TESTING.md](API_TESTING.md)
3. **Understand the code structure** - Start with routes → controllers → models
4. **Try creating features** - Add new endpoints following the pattern
5. **Learn best practices** - Review comments and code organization

## 📚 Learning Tips

1. **Start with Routes** - They show what endpoints exist
2. **Follow the code flow** - Route → Controller → Model → Database
3. **Check status codes** - Understand what each response means
4. **Experiment** - Modify code and see what breaks (in dev!)
5. **Read comments** - They explain the "why" not just the "what"

## 🚀 You're Ready!

If you see the server running and database initialized, you have a professional task management API!

### Quick Command Reference

```bash
# Start development server
npm run dev

# Start production server
npm start

# Initialize database
npm run init-db

# Install dependencies
npm install
```

---

**Happy Coding! 🎉**

Need help? Check ARCHITECTURE.md for deeper explanations.
