# API Sentinel - Phase 1: Authentication & Foundation

A production-grade SaaS application for API monitoring and management. This phase establishes the authentication system and project foundation.

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (Access & Refresh Tokens)
- bcrypt
- cookie-parser
- dotenv

### Frontend
- React (Vite)
- React Router
- Tailwind CSS
- Axios
- TanStack Query

## Project Structure

```
api-sentinel/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   └── authController.js    # Auth route handlers
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication middleware
│   │   └── errorHandler.js      # Centralized error handling
│   ├── models/
│   │   └── User.js              # User Mongoose model
│   ├── routes/
│   │   └── authRoutes.js        # Auth API routes
│   ├── services/
│   │   └── authService.js       # Business logic for auth
│   ├── utils/
│   │   └── jwt.js               # JWT utilities
│   ├── validations/
│   │   └── authValidation.js    # Request validation
│   ├── server.js                # Express server entry point
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   └── Dashboard.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   └── authService.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── postcss.config.js
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local instance or MongoDB Atlas connection string)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/api-sentinel
JWT_ACCESS_SECRET=your-super-secret-access-token-key
JWT_REFRESH_SECRET=your-super-secret-refresh-token-key
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
NODE_ENV=development
```

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  - Body: `{ name, email, password }`
  - Response: `{ success, message, data: { user, accessToken, refreshToken } }`

- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`
  - Response: `{ success, message, data: { user, accessToken } }`
  - Sets HTTP-only cookie with refresh token

- `POST /api/auth/refresh` - Refresh access token
  - Requires refresh token in HTTP-only cookie
  - Response: `{ success, message, data: { accessToken, refreshToken } }`

- `POST /api/auth/logout` - Logout user
  - Clears refresh token cookie
  - Response: `{ success, message }`

- `GET /api/auth/profile` - Get user profile
  - Requires Bearer token in Authorization header
  - Response: `{ success, data: { user } }`

## Features Implemented

### Authentication
- User registration with email validation
- Secure login with JWT access tokens
- Refresh token mechanism for persistent sessions
- HTTP-only cookies for secure token storage
- Automatic token refresh on access token expiration
- Secure logout with token cleanup
- Password hashing with bcrypt
- Protected routes with authentication middleware

### Frontend
- Premium dark theme UI (black, white, gray shades)
- Login page with form validation
- Registration page with password confirmation
- Protected dashboard page
- Automatic redirect after login
- Logout functionality
- Loading states for async operations
- Error handling and display
- Responsive design
- Authentication context for state management
- Axios interceptors for automatic token refresh

### Security
- Password hashing with bcrypt
- JWT access and refresh tokens
- HTTP-only cookies for refresh tokens
- Protected API routes
- Request validation
- Centralized error handling
- Environment variables for secrets
- CORS configuration

## Future Phases

The project is structured to easily accommodate:
- Project management
- Swagger/OpenAPI file uploads
- Endpoint parsing and discovery
- Background workers with BullMQ
- Redis integration
- Monitoring jobs
- Notifications system
- Analytics dashboard

## Development Notes

- The backend uses ES modules (`"type": "module"` in package.json)
- All API responses follow a consistent format: `{ success, message, data? }`
- Frontend uses TanStack Query for efficient data fetching
- Tailwind CSS is configured with a custom dark theme
- The UI follows a minimal, premium design inspired by Vercel, Linear, and Railway

## License

ISC
# KRATOS
# KRATOS
