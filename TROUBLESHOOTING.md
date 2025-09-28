# 🛠️ Troubleshooting Guide

## Quick Start (Recommended)

```bash
# 1. Make sure you're in the project root
cd C:\Users\saich\Desktop\crt

# 2. Install all dependencies
npm run install-all

# 3. Start MongoDB (if not running)
# Windows: Open Command Prompt as Administrator and run:
mongod

# 4. Start the application
npm start
```

## Common Issues & Solutions

### 1. MongoDB Connection Issues

**Error**: `MongoDB connection error`

**Solutions**:
```bash
# Check if MongoDB is running
npm run check-mongo

# If MongoDB is not running:
# Windows:
mongod

# macOS:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

### 2. Port Already in Use

**Error**: `Port 5000 is already in use`

**Solutions**:
```bash
# Kill processes on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F

# macOS/Linux:
lsof -ti:5000 | xargs kill -9
```

### 3. Frontend Build Issues

**Error**: `Module not found` or `Cannot resolve`

**Solutions**:
```bash
# Clear node_modules and reinstall
rm -rf node_modules frontend/node_modules
npm run install-all

# Or manually:
cd frontend
rm -rf node_modules
npm install
cd ..
npm install
```

### 4. CORS Issues

**Error**: `CORS policy` or `Access-Control-Allow-Origin`

**Solution**: The backend is already configured with CORS for localhost:5173

### 5. File Upload Issues

**Error**: `File too large` or `Upload failed`

**Solutions**:
- Check file size (should be under 50MB)
- Ensure file is .xlsx or .xls format
- Check browser console for detailed errors

## Manual Startup (If npm start fails)

### Step 1: Start MongoDB
```bash
# Windows (Command Prompt as Administrator)
mongod

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Step 2: Install Dependencies
```bash
# Root dependencies
npm install

# Frontend dependencies
cd frontend
npm install
cd ..
```

### Step 3: Start Backend
```bash
# Terminal 1
npm run server
```

### Step 4: Start Frontend
```bash
# Terminal 2
npm run client
```

## Testing the Application

### Test Backend API
```bash
# Check if backend is running
curl http://localhost:5000/api/test

# Should return: {"message":"API working","timestamp":"..."}
```

### Test Frontend
- Open browser to: `http://localhost:5173`
- Should see the modern interface with gradient background

## Full Desktop View

The application is designed for full desktop view with:
- Full viewport width (`100vw`)
- Full viewport height (`100vh`)
- Responsive grid layouts
- Modern glass-morphism design

## Debugging Commands

```bash
# Check MongoDB status
npm run check-mongo

# Test API endpoint
npm run test-api

# Check if ports are free
netstat -ano | findstr :5000
netstat -ano | findstr :5173
```

## Expected Output

When everything works correctly, you should see:

```
🚀 Starting MERN Application...

✅ MongoDB is running
📦 Installing dependencies...
✅ Batch routes loaded successfully
🚀 Server running on port 5000
📊 API available at: http://localhost:5000/api/test
🌐 Frontend running on: http://localhost:5173
```

## Still Having Issues?

1. **Check Node.js version**: `node --version` (should be 14+)
2. **Check npm version**: `npm --version`
3. **Clear all caches**: `npm cache clean --force`
4. **Restart your computer** (sometimes helps with port issues)
5. **Check Windows Firewall** (may block MongoDB)

## File Structure Check

Make sure you have this structure:
```
crt/
├── package.json
├── start.js
├── backend/
│   ├── server.js
│   ├── models/
│   └── routes/
└── frontend/
    ├── package.json
    └── src/
```
