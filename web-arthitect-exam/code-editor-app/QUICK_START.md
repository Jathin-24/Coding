# Quick Start Guide - Code Editor App

## Prerequisites Installation
```bash
# Install Node.js from: https://nodejs.org/ (LTS version)
# Install MongoDB from: https://www.mongodb.com/try/download/community
# OR use MongoDB Atlas: https://www.mongodb.com/cloud/atlas

# Verify installations
node --version
npm --version
```

---

## Step 1: Setup Project (5 minutes)

```bash
# Create project directory
mkdir code-editor-app
cd code-editor-app

# Copy all files from the provided code into this directory
# Folder structure should be:
# code-editor-app/
# ├── backend/
# │   ├── server.js
# │   ├── models/
# │   │   ├── User.js
# │   │   └── Code.js
# │   ├── routes/
# │   │   ├── auth.js
# │   │   └── code.js
# │   └── middleware/
# │       └── auth.js
# ├── frontend/
# │   ├── login.html
# │   ├── editor.html
# ├── package.json
# └── .env

# Install dependencies
npm install
```

---

## Step 2: Configure Environment (.env file)

Create a file called `.env` in the root directory:

```bash
# For Windows/Mac - Create manually or use:
echo "MONGO_URI=mongodb://localhost:27017/code-editor
JWT_SECRET=your-super-secret-key-12345
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:5500,http://127.0.0.1:5500" > .env
```

Or manually create `.env` with:
```
MONGO_URI=mongodb://localhost:27017/code-editor
JWT_SECRET=your-super-secret-key-12345
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:5500,http://127.0.0.1:5500
```

---

## Step 3: Start MongoDB (10 minutes)

### Option A: Local MongoDB
```bash
# Windows (in Command Prompt):
mongod

# macOS (in Terminal):
brew services start mongodb-community

# Linux (Ubuntu):
sudo systemctl start mongod
```

### Option B: MongoDB Atlas (Cloud)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster
4. Copy connection string
5. Update `.env` with your connection string:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/code-editor
   ```

---

## Step 4: Start Backend Server (5 minutes)

```bash
# Terminal Window 1 - Run backend
npm run dev

# You should see:
# ✓ MongoDB connected
# 🚀 Server running on http://localhost:5000
```

---

## Step 5: Start Frontend Server (5 minutes)

```bash
# Terminal Window 2 - From project root
cd frontend

# Method 1: Using VS Code Live Server
# - Right-click on login.html
# - Select "Open with Live Server"
# - Should open on http://localhost:5500

# Method 2: Using Python (if installed)
python -m http.server 5500

# Method 3: Using Node.js HTTP Server
npx http-server -p 5500
```

---

## Step 6: Test the Application

1. **Open browser** → http://localhost:5500/login.html

2. **Create an account:**
   - Roll Number: `12345`
   - Name: `John Doe`
   - Password: `password123`
   - Click "Sign Up"

3. **Login:**
   - Use the credentials you just created
   - Click "Continue"

4. **Test Editor:**
   - Write some HTML: `<h1>Hello World</h1>`
   - Write some CSS: `h1 { color: red; }`
   - Write some JavaScript: `console.log('Working!');`
   - See live preview on the right
   - Click "Save" to save your code
   - Click "New" to create new code
   - Click "My Codes" to view saved codes

5. **Check Console (F12):**
   - Open Developer Tools (F12)
   - Check Console tab for any errors
   - Backend should be running without errors

---

## Troubleshooting

### "Cannot GET /" Error
- Make sure backend is running on port 5000
- Check if MONGO_URI is correct

### "Cannot connect to MongoDB"
- Ensure MongoDB is running:
  ```bash
  # Check MongoDB status
  # Windows: Services → MongoDB Community Server
  # macOS: brew services list
  # Linux: sudo systemctl status mongod
  ```
- Or use MongoDB Atlas

### CORS Errors
- Check CORS_ORIGIN in .env includes your frontend URL
- Default: `http://localhost:5500`

### Port 5000 Already in Use
```bash
# Windows: Find and kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :5000
kill -9 <PID>
```

### Frontend doesn't load
- Check browser console (F12)
- Ensure Live Server is running on correct port
- Try http://localhost:5500 or http://127.0.0.1:5500

---

## File Structure Explanation

```
code-editor-app/
├── backend/
│   ├── server.js           # Main server file
│   ├── models/
│   │   ├── User.js         # User database model
│   │   └── Code.js         # Code snippet database model
│   ├── routes/
│   │   ├── auth.js         # Login/Signup endpoints
│   │   └── code.js         # Save/Load code endpoints
│   └── middleware/
│       └── auth.js         # JWT verification
│
├── frontend/
│   ├── login.html          # Login & signup page
│   ├── editor.html         # Main editor with preview
│   └── css/
│       └── styles.css      # (If using separate CSS)
│
├── package.json            # Project dependencies
├── .env                    # Environment configuration
└── README.md              # Documentation
```

---

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login to account
- `GET /api/auth/me` - Get current user info

### Code Management
- `POST /api/code/save` - Save/update code
- `GET /api/code/my-codes` - Get all user's codes
- `GET /api/code/:id` - Get single code
- `DELETE /api/code/:id` - Delete code

---

## Next Steps

1. **Test thoroughly** in development mode
2. **Add more features:**
   - Code sharing
   - Collaborative editing
   - Syntax highlighting
   - Code templates
   
3. **Deploy to production:**
   - See COMPLETE_GUIDE.md for hosting options
   - Use Heroku, DigitalOcean, AWS, or Vercel

4. **Improve frontend:**
   - Add dark/light theme toggle
   - Better syntax highlighting with CodeMirror
   - Responsive design improvements

---

## Common Commands Reference

```bash
# Development
npm run dev                    # Start with auto-reload

# Production
npm start                      # Start server

# Stop server
Ctrl + C (in terminal)

# View logs
npm run dev                    # See output in terminal

# Install new package
npm install package-name

# Update dependencies
npm update
```

---

## Performance Tips

- Auto-save enabled every 30 seconds
- Preview updates with 500ms debounce
- MongoDB indexes on frequently queried fields
- JWT token expires in 7 days
- CSS/JS minification in production

---

**Good luck with your code editor! 🚀**

For detailed deployment guide, see COMPLETE_GUIDE.md
