# File Setup Instructions - Step by Step

## How to Organize Files

After downloading all files, follow this structure:

```
code-editor-app/                    ← Your main project folder
│
├── backend/                        ← Create this folder
│   ├── server.js                   ← Copy: backend_server.js (rename)
│   ├── models/                     ← Create this subfolder
│   │   ├── User.js                 ← Copy: backend_user_model.js (rename)
│   │   └── Code.js                 ← Copy: backend_code_model.js (rename)
│   │
│   ├── routes/                     ← Create this subfolder
│   │   ├── auth.js                 ← Copy: backend_auth_routes.js (rename)
│   │   └── code.js                 ← Copy: backend_code_routes.js (rename)
│   │
│   └── middleware/                 ← Create this subfolder
│       └── auth.js                 ← Copy: backend_auth_middleware.js (rename)
│
├── frontend/                       ← Create this folder
│   ├── login.html                  ← Copy: frontend_login.html (rename)
│   └── editor.html                 ← Copy: frontend_editor.html (rename)
│
├── package.json                    ← Copy directly
├── .env                            ← Copy .env.example and rename to .env
├── Procfile                        ← Copy directly (for Heroku)
│
├── QUICK_START.md                  ← Copy directly
├── COMPLETE_GUIDE.md               ← Copy directly
├── README.md                       ← Copy directly
│
├── uploads/                        ← Create empty folder
└── public/                         ← Create empty folder
```

---

## File Placement Instructions

### 1. Create Main Project Folder

**Windows (Command Prompt):**
```cmd
mkdir C:\Users\YourUsername\Desktop\code-editor-app
cd C:\Users\YourUsername\Desktop\code-editor-app
```

**macOS/Linux (Terminal):**
```bash
mkdir ~/Desktop/code-editor-app
cd ~/Desktop/code-editor-app
```

### 2. Create Subdirectories

```bash
# Create all subdirectories at once
mkdir backend
mkdir backend/models
mkdir backend/routes
mkdir backend/middleware
mkdir frontend
mkdir uploads
mkdir public
```

Or manually create folders using file explorer/Finder.

### 3. Copy Backend Files

#### File: backend/server.js
```
Source: backend_server.js
Destination: backend/server.js
```

#### File: backend/models/User.js
```
Source: backend_user_model.js
Destination: backend/models/User.js
```

#### File: backend/models/Code.js
```
Source: backend_code_model.js
Destination: backend/models/Code.js
```

#### File: backend/routes/auth.js
```
Source: backend_auth_routes.js
Destination: backend/routes/auth.js
```

#### File: backend/routes/code.js
```
Source: backend_code_routes.js
Destination: backend/routes/code.js
```

#### File: backend/middleware/auth.js
```
Source: backend_auth_middleware.js
Destination: backend/middleware/auth.js
```

### 4. Copy Frontend Files

#### File: frontend/login.html
```
Source: frontend_login.html
Destination: frontend/login.html
```

#### File: frontend/editor.html
```
Source: frontend_editor.html
Destination: frontend/editor.html
```

### 5. Copy Root Files

```
Source: package.json → Destination: package.json
Source: .env.example → Destination: .env
Source: Procfile → Destination: Procfile
Source: QUICK_START.md → Destination: QUICK_START.md
Source: COMPLETE_GUIDE.md → Destination: COMPLETE_GUIDE.md
Source: README.md → Destination: README.md
```

---

## Alternative: Using Git (Recommended)

If you have Git installed, you can use this method:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit - Code Editor App"

# (Optional) Push to GitHub later
git remote add origin https://github.com/yourusername/code-editor-app.git
git push -u origin main
```

---

## File Content Summary

### Backend Files Description

| File | Purpose |
|------|---------|
| `backend/server.js` | Main Express server, routes setup |
| `backend/models/User.js` | User database schema (MongoDB) |
| `backend/models/Code.js` | Code snippet database schema |
| `backend/routes/auth.js` | Login/Signup API endpoints |
| `backend/routes/code.js` | Code save/load API endpoints |
| `backend/middleware/auth.js` | JWT token verification |

### Frontend Files Description

| File | Purpose |
|------|---------|
| `frontend/login.html` | Login/Signup page (all-in-one) |
| `frontend/editor.html` | Main editor with live preview |

### Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Node.js dependencies |
| `.env` | Environment variables (create from .env.example) |
| `Procfile` | Heroku deployment configuration |

### Documentation Files

| File | Purpose |
|------|---------|
| `QUICK_START.md` | Quick setup guide (5-15 minutes) |
| `COMPLETE_GUIDE.md` | Detailed guide with hosting options |
| `README.md` | Full documentation & API reference |

---

## Verification Checklist

After copying all files, verify your structure:

```bash
# List all files to verify
cd code-editor-app

# Windows
dir /s

# macOS/Linux
find . -type f | sort
```

You should see:
- ✅ backend/server.js
- ✅ backend/models/User.js
- ✅ backend/models/Code.js
- ✅ backend/routes/auth.js
- ✅ backend/routes/code.js
- ✅ backend/middleware/auth.js
- ✅ frontend/login.html
- ✅ frontend/editor.html
- ✅ package.json
- ✅ .env (create from .env.example)
- ✅ Procfile
- ✅ All .md files

---

## Creating .env File

### Windows (Command Prompt):
```cmd
cd code-editor-app
type nul > .env
```
Then open .env in Notepad and add:
```
MONGO_URI=mongodb://localhost:27017/code-editor
JWT_SECRET=your-super-secret-key-12345
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:5500,http://127.0.0.1:5500
```

### macOS/Linux (Terminal):
```bash
cd code-editor-app
cat > .env << EOF
MONGO_URI=mongodb://localhost:27017/code-editor
JWT_SECRET=your-super-secret-key-12345
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:5500,http://127.0.0.1:5500
EOF
```

Or copy .env.example:
```bash
cp .env.example .env
nano .env  # Edit the file
```

---

## Common Mistakes to Avoid

❌ **Wrong:** Putting all backend files in one folder
✅ **Right:** Organizing into models/, routes/, middleware/

❌ **Wrong:** Not creating the .env file
✅ **Right:** Creating .env with proper configuration

❌ **Wrong:** Renaming files to .txt or other extensions
✅ **Right:** Keep exact filenames (e.g., server.js not server.txt)

❌ **Wrong:** Missing the package.json file
✅ **Right:** Place package.json in root directory

❌ **Wrong:** Putting HTML files in root directory
✅ **Right:** Place HTML files in frontend/ folder

---

## Using VS Code (Recommended)

### Open Project in VS Code

```bash
# Navigate to project
cd code-editor-app

# Open in VS Code
code .
```

### Inside VS Code:
1. File → Open Folder → Select code-editor-app
2. You'll see the file tree on the left
3. Can create folders/files directly in VS Code
4. Drag files from downloads into VS Code

---

## Next Steps After File Setup

1. **Verify installation:**
   ```bash
   node --version      # Should be v20+
   npm --version       # Should be v10+
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start MongoDB:**
   ```bash
   mongod
   ```

4. **Start backend:**
   ```bash
   npm run dev
   ```

5. **Start frontend:**
   ```bash
   cd frontend
   python -m http.server 5500
   ```

6. **Open browser:**
   ```
   http://localhost:5500/login.html
   ```

---

## Need Help?

- **File structure unclear?** → See COMPLETE_GUIDE.md Phase 1, Step 2
- **Don't know how to copy files?** → Use copy-paste in file explorer
- **Getting errors?** → Check QUICK_START.md Troubleshooting section
- **Want to deploy?** → See COMPLETE_GUIDE.md Phase 7

---

**Once you've set up the files, follow QUICK_START.md for running the application! 🚀**
