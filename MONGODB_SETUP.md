# MongoDB Setup Guide for Crushify

## ✅ Current Status
MongoDB is **already installed** (version 7.0.2) and the **service is running** on your system!

## Quick Start

### 1. Verify MongoDB is Running
The MongoDB service should already be running. If you need to start it manually:

**Option A: Using Services (Recommended)**
1. Press `Win + R`, type `services.msc` and press Enter
2. Find "MongoDB Server (MongoDB)" in the list
3. Right-click and select "Start" (if not already running)

**Option B: Using Command Prompt (as Administrator)**
```bash
net start MongoDB
```

**Option C: Using PowerShell (as Administrator)**
```powershell
Start-Service MongoDB
```

### 2. Check MongoDB Connection
Your backend server is configured to connect to:
- **Host**: `localhost`
- **Port**: `27017` (default MongoDB port)
- **Database**: `crushify`

### 3. Environment Configuration
Make sure you have a `.env` file in the root directory with:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crushify
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

**Note**: The `.env` file is in `.gitignore` for security. If it doesn't exist, create it manually.

### 4. Test the Connection
When you start your backend server with `npm start`, you should see:
```
MongoDB connected
Server running on port 5000
```

If you see an error, check:
- MongoDB service is running (see step 1)
- Port 27017 is not blocked by firewall
- MongoDB is listening on the default port

## Troubleshooting

### MongoDB Service Not Running
1. Open Services (`services.msc`)
2. Find "MongoDB Server (MongoDB)"
3. Right-click → Properties
4. Set Startup type to "Automatic"
5. Click "Start"

### Connection Refused Error
- Check if MongoDB is running: `Get-Service MongoDB`
- Verify port 27017 is not in use: `netstat -ano | findstr :27017`
- Check MongoDB logs (usually in `C:\Program Files\MongoDB\Server\7.0\log\`)

### Create Database Manually (Optional)
If you want to verify the database exists, you can use MongoDB Compass (GUI) or mongosh:
- Download MongoDB Compass: https://www.mongodb.com/try/download/compass
- Connect to: `mongodb://localhost:27017`
- Create database: `crushify`

## Using MongoDB Compass (GUI Tool - Recommended)

1. Download from: https://www.mongodb.com/try/download/compass
2. Install and open MongoDB Compass
3. Connect to: `mongodb://localhost:27017`
4. You'll see your `crushify` database appear automatically when your app creates it

## Your Current Setup

✅ MongoDB installed (v7.0.2)
✅ MongoDB service running
✅ Backend configured to connect to `mongodb://localhost:27017/crushify`

**You're all set!** Just make sure your backend server is running and it will automatically connect to MongoDB.



