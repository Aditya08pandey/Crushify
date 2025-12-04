# Crushify - Social Media & Dating Platform

A MERN stack application that combines social media and dating features with separate login systems.

## Features

- Welcome page with two distinct entry points (Socialiser and Dating)
- Separate authentication for each user type
- Beautiful, modern UI with gradient designs
- Login and Signup functionality

## Tech Stack

- **Frontend**: React, React Router
- **Backend**: Node.js, Express
- **Database**: MongoDB, Mongoose
- **Authentication**: JWT, bcrypt

## Setup Instructions

### Backend Setup

1. Navigate to the root directory
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file (already created) with:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/crushify
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   ```

4. Make sure MongoDB is running on your system

5. Start the server:
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React app:
   ```bash
   npm start
   ```

The app will open at `http://localhost:3000`

## Project Structure

```
crush_it/
├── server.js              # Express server
├── routes/
│   └── auth.js           # Authentication routes
├── models/
│   └── User.js           # User model
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── Welcome.js    # Welcome page
│       │   └── Auth.js        # Login/Signup page
│       ├── App.js
│       └── index.js
└── package.json
```

## Usage

1. Start the backend server (port 5000)
2. Start the frontend (port 3000)
3. Visit `http://localhost:3000`
4. Click on either "Join as a Socialiser" or "Join for Dating"
5. Login or Sign up with your credentials

## Next Steps

- Create dashboard pages for each user type
- Add profile management
- Implement social media features
- Implement dating features

