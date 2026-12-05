# CodeHub - Web-based Code Editor

A modern, feature-rich HTML/CSS/JavaScript code editor with live preview, user authentication, and code persistence.

![Status](https://img.shields.io/badge/status-ready-brightgreen)
![Node](https://img.shields.io/badge/Node.js-v20+-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## Features

### 🎨 Code Editing
- **Live Preview** - See changes in real-time as you code
- **Three Language Support** - HTML, CSS, and JavaScript in one place
- **Tabbed Interface** - Easy switching between languages
- **Line Numbers** - Track your position in the code
- **Auto-save** - Save every 30 seconds automatically

### 👤 User Management
- **Registration** - Sign up with Roll Number and Name
- **Authentication** - Secure login with JWT tokens
- **User Dashboard** - Manage all your code snippets
- **Profile** - View your user information

### 💾 Code Management
- **Save Snippets** - Save multiple code projects
- **Load Code** - Quick access to previous projects
- **Delete Code** - Remove unwanted snippets
- **Code Titles** - Organize with custom titles
- **Auto-naming** - Default "Untitled" if no title provided

### 🚀 Performance
- **Debounced Preview** - Smooth, responsive updates
- **Efficient Rendering** - Optimized iframe handling
- **Auto-save** - Never lose your work
- **Fast Loading** - Minimal dependencies

---

## Technology Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling (Dark theme)
- **Vanilla JavaScript** - No dependencies
- **Fetch API** - HTTP requests

### Database
- **MongoDB Community** - Local development
- **MongoDB Atlas** - Cloud deployment

---

## Installation & Setup

### Quick Start (5 minutes)
See `QUICK_START.md` for step-by-step instructions

### Prerequisites
- Node.js v20+ ([Download](https://nodejs.org/))
- MongoDB ([Local](https://www.mongodb.com/try/download/community) or [Atlas](https://www.mongodb.com/cloud/atlas))
- Code Editor (VS Code recommended)

### Installation Steps

```bash
# 1. Clone/Download project
git clone <your-repo-url>
cd code-editor-app

# 2. Install dependencies
npm install

# 3. Create .env file
echo "MONGO_URI=mongodb://localhost:27017/code-editor
JWT_SECRET=your-secret-key-here
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5500" > .env

# 4. Start MongoDB
mongod

# 5. Start backend (Terminal 1)
npm run dev

# 6. Start frontend (Terminal 2)
cd frontend
python -m http.server 5500
# OR right-click login.html → Open with Live Server (VS Code)

# 7. Open browser
http://localhost:5500/login.html
```

---

## Project Structure

```
code-editor-app/
├── backend/
│   ├── server.js              # Express server setup
│   ├── models/
│   │   ├── User.js            # User schema
│   │   └── Code.js            # Code snippet schema
│   ├── routes/
│   │   ├── auth.js            # Authentication endpoints
│   │   └── code.js            # Code CRUD endpoints
│   └── middleware/
│       └── auth.js            # JWT verification
├── frontend/
│   ├── login.html             # Authentication page
│   ├── editor.html            # Main editor page
│   └── css/                   # (For future styling)
├── uploads/                   # File storage (future)
├── .env                       # Environment variables
├── package.json               # Dependencies
├── QUICK_START.md             # Quick setup guide
└── COMPLETE_GUIDE.md          # Detailed deployment guide
```

---

## API Documentation

### Authentication Endpoints

#### Sign Up
```
POST /api/auth/signup
Content-Type: application/json

{
  "rollNo": "12345",
  "name": "John Doe",
  "email": "john@example.com",  // optional
  "password": "password123"
}

Response:
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "rollNo": "12345",
    "name": "John Doe",
    "createdAt": "2024-01-29T10:00:00Z"
  }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "rollNo": "12345",
  "password": "password123"
}

Response:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### Code Endpoints

#### Save Code
```
POST /api/code/save
Authorization: Bearer <token>
Content-Type: application/json

{
  "id": "optional-id-to-update",
  "title": "My Project",
  "html": "<h1>Hello</h1>",
  "css": "h1 { color: red; }",
  "javascript": "console.log('Hello');"
}

Response:
{
  "message": "Code saved successfully",
  "code": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "title": "My Project",
    "html": "...",
    "css": "...",
    "javascript": "...",
    "createdAt": "2024-01-29T10:00:00Z",
    "updatedAt": "2024-01-29T10:00:00Z"
  }
}
```

#### Get User's Codes
```
GET /api/code/my-codes
Authorization: Bearer <token>

Response:
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "title": "My Project",
    "createdAt": "2024-01-29T10:00:00Z",
    "updatedAt": "2024-01-29T10:00:00Z"
  },
  ...
]
```

#### Get Single Code
```
GET /api/code/:id
Authorization: Bearer <token> (optional if public)

Response:
{
  "_id": "507f1f77bcf86cd799439012",
  "title": "My Project",
  "html": "...",
  "css": "...",
  "javascript": "...",
  "createdAt": "2024-01-29T10:00:00Z"
}
```

#### Delete Code
```
DELETE /api/code/:id
Authorization: Bearer <token>

Response:
{
  "message": "Code deleted successfully"
}
```

---

## Usage Guide

### Creating an Account
1. Go to http://localhost:5500/login.html
2. Click "Sign Up"
3. Enter your Roll Number, Name, and Password
4. Click "Create"
5. You'll be redirected to the editor

### Writing Code
1. Click on HTML/CSS/JavaScript tabs to switch
2. Write your code in the editor
3. See live preview on the right side
4. Preview updates automatically (500ms delay)

### Saving Code
1. Give your code a title in the top input field
2. Click "💾 Save" button
3. You'll see a "Code saved successfully" message
4. Code auto-saves every 30 seconds

### Managing Code
1. Click "📋 My Codes" to open sidebar
2. Select any code to load it
3. Right-click or use delete option to remove codes
4. Click "➕ New" to start fresh

---

## Deployment Guide

### Option 1: Heroku (Easiest)
See `COMPLETE_GUIDE.md` - Phase 7, Option 1

### Option 2: DigitalOcean (Recommended)
See `COMPLETE_GUIDE.md` - Phase 7, Option 3

### Option 3: AWS
See `COMPLETE_GUIDE.md` - Phase 7, Option 2

### Option 4: Vercel + Firebase
See `COMPLETE_GUIDE.md` - Phase 7, Option 4

---

## Environment Variables

Create `.env` file in root directory:

```
# Database
MONGO_URI=mongodb://localhost:27017/code-editor
# OR for MongoDB Atlas:
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/db

# Security
JWT_SECRET=your-random-secret-key-here

# Server
PORT=5000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:5500
```

---

## Features Roadmap

### Phase 1 (Current) ✅
- [x] User authentication
- [x] Code editor with 3 languages
- [x] Live preview
- [x] Save/Load code
- [x] Auto-save functionality

### Phase 2 (Upcoming)
- [ ] Code sharing with public links
- [ ] Syntax highlighting (CodeMirror/Highlight.js)
- [ ] Code templates
- [ ] Export as HTML file
- [ ] Collaborative editing (WebSockets)

### Phase 3 (Future)
- [ ] AI-powered code suggestions
- [ ] Theme customization
- [ ] Code version history
- [ ] Teamwork/permissions
- [ ] Browser extensions

---

## Troubleshooting

### Issue: "Cannot GET /"
**Solution:**
- Check backend is running: `npm run dev`
- Check MongoDB is running: `mongod`
- Check PORT in .env is 5000

### Issue: CORS Errors
**Solution:**
- Update CORS_ORIGIN in .env
- Ensure frontend URL is listed
- Default: `http://localhost:5500`

### Issue: Login not working
**Solution:**
- Check MongoDB connection
- Verify JWT_SECRET is set in .env
- Check browser console (F12) for errors

### Issue: Live preview not updating
**Solution:**
- Check browser console for JavaScript errors
- Clear browser cache (Ctrl+Shift+Delete)
- Refresh the page (F5)
- Check network tab in DevTools

### Issue: Port already in use
**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :5000
kill -9 <PID>
```

---

## Security Considerations

### Implemented
- ✅ Password hashing (bcryptjs)
- ✅ JWT authentication
- ✅ CORS protection
- ✅ Environment variable protection
- ✅ Input validation

### Recommendations for Production
- [ ] Use HTTPS/SSL certificate
- [ ] Add rate limiting
- [ ] Implement CSRF protection
- [ ] Add input sanitization
- [ ] Setup database backups
- [ ] Enable database encryption
- [ ] Add logging & monitoring
- [ ] Regular security audits

---

## Performance Metrics

- **Frontend Load Time**: < 2 seconds
- **Preview Update**: 500ms debounce
- **Auto-save Interval**: 30 seconds
- **Database Queries**: Optimized with indexes
- **Memory Usage**: ~50-100MB (Node.js)

---

## Browser Support

| Browser | Support |
|---------|---------|
| Chrome  | ✅ v90+ |
| Firefox | ✅ v88+ |
| Safari  | ✅ v14+ |
| Edge    | ✅ v90+ |
| IE 11   | ❌ Not supported |

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License - see LICENSE file for details.

---

## Support & Questions

- 📧 Email: support@example.com
- 💬 GitHub Issues: Create an issue
- 📚 Documentation: See COMPLETE_GUIDE.md

---

## Changelog

### v1.0.0 (January 2024)
- Initial release
- User authentication
- Code editor with live preview
- Save/load functionality
- Auto-save feature
- Dark theme UI

---

## Acknowledgments

- Express.js documentation
- MongoDB documentation
- Inspired by CodePen, JSFiddle
- Community feedback and suggestions

---

**Happy Coding! 🚀**

Made with ❤️ for developers
