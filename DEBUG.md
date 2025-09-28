# 🐛 Debug Guide - "Unexpected end of JSON input"

## Quick Diagnosis

Run these commands in order to identify the issue:

```bash
# 1. Check if MongoDB is running
npm run check-mongo

# 2. Check if backend server is running
npm run test-api

# 3. Check if frontend can reach backend
# Open browser console (F12) and look for network errors
```

## Step-by-Step Debugging

### Step 1: Verify MongoDB Connection
```bash
npm run check-mongo
```

**Expected Output:**
```
✅ MongoDB OK
```

**If Error:**
- MongoDB is not running
- Start MongoDB: `mongod` (Windows) or `brew services start mongodb-community` (macOS)

### Step 2: Test Backend API
```bash
npm run test-api
```

**Expected Output:**
```
🧪 Testing Backend API...

1️⃣ Testing /api/test...
✅ /api/test working: { message: 'API working', timestamp: '...' }

2️⃣ Testing /api/batch...
✅ /api/batch working: []

3️⃣ Testing POST /api/batch...
✅ Batch created successfully: { _id: '...', name: 'Test Batch', createdAt: '...' }

🎉 Backend API is working correctly!
```

**If Error:**
- Backend server is not running
- Start backend: `npm run server`

### Step 3: Check Frontend Console
1. Open browser: http://localhost:5173
2. Press F12 to open Developer Tools
3. Go to Console tab
4. Look for error messages

**Common Console Errors:**
- `Failed to fetch` = Backend not running
- `CORS error` = CORS configuration issue
- `Unexpected end of JSON input` = Backend returning HTML instead of JSON

### Step 4: Check Network Tab
1. Open Developer Tools (F12)
2. Go to Network tab
3. Refresh the page
4. Look for failed requests (red entries)

**Common Network Issues:**
- `localhost:5000/api/batch` returns 404 = Backend routes not loaded
- `localhost:5000/api/batch` returns 500 = Database connection issue
- `localhost:5000/api/batch` returns HTML = Wrong route or server error

## Common Fixes

### Fix 1: Backend Server Not Running
```bash
# Start backend server
npm run server

# Should see:
# ✅ MongoDB connected successfully
# ✅ Batch routes loaded successfully
# 🚀 Server running on port 5000
```

### Fix 2: MongoDB Not Running
```bash
# Windows
mongod

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Fix 3: Port Conflicts
```bash
# Check what's using port 5000
netstat -ano | findstr :5000

# Kill process if needed
taskkill /PID <PID_NUMBER> /F
```

### Fix 4: Dependencies Missing
```bash
# Reinstall all dependencies
rm -rf node_modules frontend/node_modules
npm run install-all
```

## Manual Testing

### Test Backend Directly
```bash
# Test basic endpoint
curl http://localhost:5000/api/test

# Should return: {"message":"API working","timestamp":"..."}
```

### Test Frontend API Calls
Open browser console and run:
```javascript
// Test API call
fetch('/api/batch')
  .then(res => res.json())
  .then(data => console.log('✅ API working:', data))
  .catch(err => console.error('❌ API error:', err))
```

## Expected Working State

When everything is working correctly:

1. **MongoDB**: Running on port 27017
2. **Backend**: Running on port 5000 with routes loaded
3. **Frontend**: Running on port 5173 with API calls working
4. **Browser**: Shows modern interface without console errors

## Still Having Issues?

1. **Check all ports are free:**
   ```bash
   netstat -ano | findstr :27017
   netstat -ano | findstr :5000
   netstat -ano | findstr :5173
   ```

2. **Restart everything:**
   ```bash
   # Kill all processes
   taskkill /f /im node.exe
   taskkill /f /im mongod.exe
   
   # Restart MongoDB
   mongod
   
   # Restart application
   npm start
   ```

3. **Check firewall/antivirus** - may be blocking connections

4. **Try different ports** if 5000/5173 are blocked
