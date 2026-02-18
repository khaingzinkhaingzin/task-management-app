# Quick Reference Guide

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start

# Initialize database
npm run init-db
```

## 📚 File Structure at a Glance

| Folder             | Purpose           | Key Files                                |
| ------------------ | ----------------- | ---------------------------------------- |
| `src/config/`      | Configuration     | `database.js`, `constants.js`            |
| `src/controllers/` | Business logic    | `AuthController.js`, `TaskController.js` |
| `src/models/`      | Database queries  | `UserModel.js`, `TaskModel.js`           |
| `src/routes/`      | API endpoints     | `authRoutes.js`, `taskRoutes.js`         |
| `src/middleware/`  | Processing layers | `auth.js`, `errorHandler.js`             |
| `src/validators/`  | Input validation  | `schema.js`                              |
| `src/utils/`       | Helper functions  | `helpers.js`                             |
| `database/`        | DB setup          | `init.js`                                |

## 🔑 Key Concepts

### Architecture Pattern: MVC

```
Request → Router(routes/) → Controller(controllers/) → Model(models/) → Database
```

### Authentication Flow

```
1. User registers → Password hashed → Stored in DB
2. User logs in → Password compared → JWT token generated
3. Token sent with each protected request → Verified by middleware
```

### API Response Format

```javascript
// Success
{ success: true, message: "...", data: {...} }

// Error
{ success: false, message: "...", errors: "..." }
```

## 📋 Common API Patterns

### Protected Routes

```javascript
router.get("/endpoint", verifyToken, Controller.method);
```

### Input Validation

```javascript
router.post("/endpoint", validate(schema), Controller.method);
```

### Database Query

```javascript
const result = await Model.method(params);
const response = formatResponse(true, "message", result);
```

## 🔐 Security Checklist

- [ ] Change `JWT_SECRET` in production
- [ ] Use HTTPS in production
- [ ] Validate all inputs
- [ ] Hash passwords (bcryptjs does this)
- [ ] Use parameterized queries (mysql2 does this)
- [ ] Implement rate limiting (already included)
- [ ] Add security headers (Helmet does this)

## 🐛 Common Issues

| Issue                  | Solution                    |
| ---------------------- | --------------------------- |
| "Cannot find module"   | Run `npm install`           |
| "ECONNREFUSED"         | Check MySQL is running      |
| "Port already in use"  | Change PORT in .env         |
| "Invalid token"        | Get new token by logging in |
| "Email already exists" | Use different email         |

## 📊 Database Schema Quick View

```sql
Users:
- id (PK)
- first_name
- last_name
- email (UNIQUE)
- password_hash
- created_at
- updated_at

Tasks:
- id (PK)
- user_id (FK → users)
- title
- description
- priority (low|medium|high|urgent)
- status (pending|in_progress|completed|archived)
- due_date
- created_at
- updated_at
```

## 🎯 Testing Quick Commands

```bash
# Health check
curl http://localhost:5000/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@test.com","password":"pass123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"pass123"}'

# Create task (use token from login response)
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_HERE" \
  -d '{"title":"Task 1","priority":"high"}'
```

## 📖 Documentation Files

- **README.md** - Project overview and full documentation
- **SETUP_GUIDE.md** - Step-by-step setup instructions
- **ARCHITECTURE.md** - Deep dive into design patterns and best practices
- **API_TESTING.md** - Complete testing examples with Postman, cURL, etc
- **QUICK_REFERENCE.md** - This file!

## 🔗 Related Technologies

- [Express.js Docs](https://expressjs.com/)
- [MySQL2 Docs](https://github.com/sidorares/node-mysql2)
- [JWT Guide](https://jwt.io/)
- [Joi Validation](https://joi.dev/)
- [RESTful API Design](https://restfulapi.net/)

## 💡 Learning Path

1. Read **README.md** - Understand what the app does
2. Check **SETUP_GUIDE.md** - Get it running
3. Use **API_TESTING.md** - Test the endpoints
4. Review **ARCHITECTURE.md** - Learn the design
5. Explore **src/** - Study the code
6. Modify & Experiment - Create your own features

## 🚆 Development Workflow

```
1. Start server → npm run dev
2. Make code changes
3. Server auto-reloads (nodemon)
4. Test changes with API requests
5. Check server console for errors
6. Fix issues
7. Repeat
```

## 📌 Important Files to Know

| File                     | Purpose                 |
| ------------------------ | ----------------------- |
| `server.js`              | App setup, server start |
| `src/routes/index.js`    | Main route aggregator   |
| `src/config/database.js` | DB connection pool      |
| `src/middleware/auth.js` | JWT verification        |
| `src/controllers/*`      | Business logic          |
| `src/models/*`           | Database operations     |
| `database/init.js`       | Database setup          |
| `.env`                   | Configuration secrets   |

## 🎬 Next Steps

1. **Setup** - Follow SETUP_GUIDE.md
2. **Test** - Use API_TESTING.md examples
3. **Learn** - Read ARCHITECTURE.md
4. **Code** - Review controllers/models
5. **Extend** - Add new endpoints

---

Keep this file handy for quick reference! 📌
