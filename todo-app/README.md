# Todo App - Frontend (React + Material UI)

A modern, role-based todo application with user authentication and task management using React and Material UI.

## Features

- User registration and authentication
- Role-based access control (User, Admin)
- Responsive Material UI design
- View assigned tasks (for users)
- Update task status
- Admin dashboard to assign tasks to users
- Session management with JWT tokens
- Secure logout functionality

## Tech Stack

- **React 18** - JavaScript library for building user interfaces
- **Material UI (MUI)** - Component library for beautiful UI
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **JavaScript (ES6+)**

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend server running on `http://localhost:5000`

## Installation

1. Navigate to the project directory:
```bash
cd todo-app
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with backend API URL:
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Running the Application

### Development mode:
```bash
npm start
```

The app will open at `http://localhost:3000`

### Build for production:
```bash
npm run build
```

## Project Structure

```
src/
├── App.js              # Main App component with routing
├── index.js            # Entry point with Material UI theme
├── pages/
│   ├── Login.js        # Login page
│   ├── Signup.js       # Signup page
│   ├── Dashboard.js    # Main dashboard
│   ├── Auth.css        # Auth pages styling
│   └── Dashboard.css   # Dashboard styling
├── App.css             # App styling
├── index.css           # Global styling
public/
├── index.html          # HTML template
```

## Pages

### Login Page (`/login`)
- Email and password login
- Link to signup page
- Error handling and loading states

### Signup Page (`/signup`)
- New user registration
- Name, email, and password fields
- Password confirmation
- Redirect to login on success

### Dashboard (`/dashboard`)
- **For Users:**
  - View assigned tasks
  - Update task status (Pending → In Progress → Completed)
  - See task creator and description

- **For Admins:**
  - View all tasks
  - Assign new tasks to users
  - Task assignment dialog with user selection

## API Integration

The app uses Axios to communicate with the backend:

### Authentication
```javascript
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/logout
```

### Tasks
```javascript
GET /api/tasks              // Get user's tasks
PUT /api/tasks/:id          // Update task status
```

### Admin
```javascript
GET /api/admin/users        // Get all users
POST /api/admin/tasks       // Assign new task
GET /api/admin/tasks        // Get all tasks
```

## Authentication Flow

1. User signs up or logs in
2. Backend returns JWT token
3. Token stored in localStorage
4. Token included in Authorization header for API requests
5. Token verified on backend for protected routes
6. User can logout to clear token and session

## Material UI Components Used

- AppBar - Top navigation bar
- Button - Action buttons
- TextField - Form inputs
- Card - Task display
- Grid - Responsive layout
- Dialog - Task assignment modal
- Select - Dropdown menus
- Alert - Error/success messages
- CircularProgress - Loading indicator
- Typography - Text elements
- Container - Layout wrapper

## Styling

- Material UI theme customization in `index.js`
- Additional CSS for page-specific styling
- Responsive design for mobile and desktop
- Color scheme: Primary blue (#1976d2), Secondary pink (#dc004e)

## Environment Variables

- `REACT_APP_API_URL` - Backend API base URL (default: http://localhost:5000/api)

## Usage

### As a Regular User:
1. Sign up with your details
2. Login with your credentials
3. View tasks assigned to you
4. Click on task status dropdown to update status
5. Click Logout button to exit

### As an Admin:
1. Login with admin credentials
2. View all tasks in the system
3. Click "Assign New Task" button
4. Fill in task details and select a user to assign
5. Task appears in the system immediately
6. Click Logout button to exit

## Error Handling

- Toast/Alert messages for success and error operations
- Form validation before API calls
- Proper error messages from backend
- Loading states during API requests

## Security Features

- Passwords hashed on backend
- JWT token-based authentication
- Protected routes requiring authentication
- Role-based access control
- Secure token storage in localStorage
- Logout clears all session data

## Notes

- Make sure backend server is running before starting the frontend
- Default API URL is `http://localhost:5000/api`
- Update `.env` file if backend runs on different port/domain
- All forms include validation and error handling
