npm# Todo App - Backend (Node.js + Express + MongoDB)

A role-based REST API for a Todo application with user authentication and task management.

## Features

- User authentication (Signup, Login, Logout)
- Role-based access control (User, Admin)
- Task management (CRUD operations)
- Task status updates
- Admin task assignment
- JWT token-based authentication

## Tech Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account (or local MongoDB)

## Installation

1. Navigate to the project directory:
```bash
cd todo-app-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your MongoDB Atlas connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/todo-app
JWT_SECRET=your-secret-key
PORT=5000
```

## Running the Server

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication Routes (`/api/auth`)

**POST /signup**
- Register a new user
- Body: `{ name, email, password, role }`
- Returns: `{ token, userId, role }`

**POST /login**
- User login
- Body: `{ email, password }`
- Returns: `{ token, userId, role }`

**POST /logout**
- Logout (requires authentication)

### Task Routes (`/api/tasks`)

**GET /**
- Get tasks for logged-in user (users see their assigned tasks, admins see all)
- Headers: `Authorization: Bearer <token>`

**GET /:id**
- Get a specific task
- Headers: `Authorization: Bearer <token>`

**PUT /:id**
- Update task status
- Headers: `Authorization: Bearer <token>`
- Body: `{ status: 'pending' | 'in-progress' | 'completed' }`

**DELETE /:id**
- Delete task (admin only)
- Headers: `Authorization: Bearer <token>`

### Admin Routes (`/api/admin`)

**GET /users**
- Get all non-admin users
- Headers: `Authorization: Bearer <token>`

**GET /tasks**
- Get all tasks
- Headers: `Authorization: Bearer <token>`

**POST /tasks**
- Create and assign a new task
- Headers: `Authorization: Bearer <token>`
- Body: `{ title, description, assignedTo }`

**PUT /tasks/:id**
- Update task details
- Headers: `Authorization: Bearer <token>`
- Body: `{ title, description, status, assignedTo }`

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'user' | 'admin',
  createdAt: Date
}
```

### Task
```javascript
{
  title: String,
  description: String,
  status: 'pending' | 'in-progress' | 'completed',
  assignedTo: ObjectId (ref: User),
  createdBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

## Environment Variables

- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT signing
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Node environment (development/production)

## Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

Each error response includes a message explaining the issue.

## Notes

- Passwords are hashed using bcryptjs before storing in the database
- JWT tokens expire after 7 days
- Admin users can manage tasks and users
- Regular users can only view and update their assigned tasks
