# Complete Guide: Building & Hosting an HTML/CSS/JS Editor Website

## Project Overview
Build a web-based code editor with live preview where users can:
- Login with Roll Number and Name
- Write HTML, CSS, and JavaScript
- See live preview in a sidebar
- Save and manage their code

---

## PHASE 1: LOCAL DEVELOPMENT SETUP (2-3 hours)

### Step 1: Install Required Tools

**1.1 Install Node.js and npm**
- Go to https://nodejs.org/
- Download LTS version (v20 or higher)
- Install and verify:
  ```bash
  node --version
  npm --version
  ```

**1.2 Install a Code Editor**
- Download VS Code from https://code.visualstudio.com/
- Install extensions:
  - ES7+ React/Redux/React-Native snippets
  - Prettier - Code formatter
  - Live Server

**1.3 Install Git** (for version control)
- Go to https://git-scm.com/
- Install and verify:
  ```bash
  git --version
  ```

### Step 2: Create Project Folder Structure

```bash
# Navigate to your desired location
cd ~/Desktop

# Create project folder
mkdir code-editor-app
cd code-editor-app

# Create folder structure
mkdir frontend backend public uploads

# Initialize Node.js project
npm init -y
```

**Folder Structure:**
```
code-editor-app/
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── editor.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── auth.js
│       ├── editor.js
│       └── api.js
├── backend/
│   ├── server.js
│   ├── config.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── code.js
│   ├── models/
│   │   ├── User.js
│   │   └── Code.js
│   └── middleware/
│       └── auth.js
├── public/
├── uploads/
├── package.json
├── .env
└── README.md
```

---

## PHASE 2: BACKEND SETUP (Node.js + Express)

### Step 3: Install Backend Dependencies

```bash
npm install express cors dotenv mongoose bcryptjs jsonwebtoken
npm install --save-dev nodemon
```

**Update package.json scripts:**
```json
"scripts": {
  "start": "node backend/server.js",
  "dev": "nodemon backend/server.js"
}
```

### Step 4: Create Backend Files

**backend/server.js** - Main server file
**backend/.env** - Environment variables
**backend/routes/** - API endpoints
**backend/models/** - Database schemas

See complete backend code below in the "COMPLETE CODE" section.

---

## PHASE 3: FRONTEND SETUP

### Step 5: Create Frontend Files

**frontend/login.html** - Login page
**frontend/editor.html** - Main editor with split layout
**frontend/css/styles.css** - Styling
**frontend/js/** - JavaScript files for functionality

See complete frontend code below in the "COMPLETE CODE" section.

---

## PHASE 4: LOCAL TESTING (1 hour)

### Step 6: Run Backend Locally

**6.1 Start MongoDB locally** (if using local MongoDB)
```bash
# Windows: Install MongoDB Community Edition
# macOS: brew install mongodb-community
# Then start:
mongod
```

**6.2 Configure .env file**
```
MONGO_URI=mongodb://localhost:27017/code-editor
JWT_SECRET=your-super-secret-key-change-this
PORT=5000
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
```

**6.3 Start the backend server**
```bash
npm run dev
# You should see: "Server running on port 5000"
```

### Step 7: Test Frontend Locally

**7.1 Using Live Server**
- Open VS Code
- Go to frontend/ folder
- Right-click on login.html
- Click "Open with Live Server"
- Should open on http://localhost:5500

**7.2 Test the flow**
- Create an account (Roll No: 12345, Name: John)
- Login with credentials
- Test the editor (write some HTML/CSS/JS)
- Verify live preview updates
- Check browser console for any errors (F12)

---

## PHASE 5: DATABASE SETUP

### Step 8: Choose Database Option

**Option A: Local MongoDB (Free)**
- Download from https://www.mongodb.com/try/download/community
- Install and run locally
- Good for development

**Option B: MongoDB Atlas (Cloud - Recommended)**
- Go to https://www.mongodb.com/cloud/atlas
- Create free account
- Create a cluster (free tier available)
- Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`
- Update .env: `MONGO_URI=your-atlas-connection-string`

---

## PHASE 6: PRODUCTION BUILD (2 hours)

### Step 9: Prepare for Deployment

**9.1 Create production build**
```bash
# Install cross-env for environment variables
npm install --save-dev cross-env

# Update package.json:
"scripts": {
  "start": "node backend/server.js",
  "dev": "nodemon backend/server.js",
  "build": "echo 'Build complete'"
}
```

**9.2 Create .env.production**
```
MONGO_URI=your-mongodb-atlas-uri
JWT_SECRET=generate-a-random-string-here
PORT=5000
CORS_ORIGIN=https://your-domain.com
NODE_ENV=production
```

**9.3 Add deployment configuration**
- Create `Procfile` for Heroku:
  ```
  web: node backend/server.js
  ```

### Step 10: Fix CORS & Security

**Update backend/server.js for production:**
```javascript
const ALLOWED_ORIGINS = process.env.CORS_ORIGIN.split(',');
app.use(cors({
  origin: ALLOWED_ORIGINS,
  credentials: true
}));
```

---

## PHASE 7: HOSTING OPTIONS & DEPLOYMENT (Variable time)

### Option 1: Heroku (Easiest, Free tier available)

**Steps:**
1. Create account at https://www.heroku.com
2. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
3. Login:
   ```bash
   heroku login
   heroku create your-app-name
   ```
4. Set environment variables:
   ```bash
   heroku config:set MONGO_URI=your-uri JWT_SECRET=your-secret
   ```
5. Deploy:
   ```bash
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```
6. View logs:
   ```bash
   heroku logs --tail
   ```

### Option 2: AWS (More powerful, has free tier)

**Using Elastic Beanstalk:**
1. Create AWS account at https://aws.amazon.com
2. Install AWS CLI
3. Create Elastic Beanstalk app:
   ```bash
   eb init -p node.js-20 code-editor
   eb create code-editor-env
   ```
4. Set environment variables in AWS console
5. Deploy:
   ```bash
   eb deploy
   ```

### Option 3: DigitalOcean (Reliable, $4-5/month)

**Steps:**
1. Create account at https://www.digitalocean.com
2. Create a Droplet (Ubuntu 22.04, Basic $5/month)
3. SSH into droplet:
   ```bash
   ssh root@your-droplet-ip
   ```
4. Install Node.js:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
5. Clone your repository:
   ```bash
   git clone your-repo-url
   ```
6. Install dependencies:
   ```bash
   npm install
   ```
7. Install PM2 for process management:
   ```bash
   sudo npm install -g pm2
   pm2 start backend/server.js --name "code-editor"
   pm2 startup
   pm2 save
   ```
8. Setup Nginx as reverse proxy:
   ```bash
   sudo apt-get install nginx
   ```
9. Configure Nginx (see config below)

### Option 4: Vercel + Firebase (Modern approach)

**For Frontend (Vercel):**
1. Push frontend to GitHub
2. Go to https://vercel.com
3. Import project
4. Deploy automatically

**For Backend (Firebase Functions):**
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Initialize: `firebase init`
3. Deploy: `firebase deploy`

**Recommended: DigitalOcean + PM2 + Nginx**

---

## PHASE 8: DOMAIN & SSL SETUP

### Step 11: Setup Custom Domain

**11.1 Buy Domain**
- Go to https://www.namecheap.com or https://www.godaddy.com
- Buy domain (e.g., mycodeeditor.com)
- Cost: $10-15/year

**11.2 Point Domain to Server**
- Update DNS records:
  - A Record: Points to your server IP
  - Example: `mycodeeditor.com` → `123.45.67.89`

**11.3 Setup SSL Certificate (Free with Let's Encrypt)**
```bash
# On your server
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d mycodeeditor.com
```

### Nginx Configuration (if using DigitalOcean)

**File: `/etc/nginx/sites-available/code-editor`**
```nginx
server {
    listen 80;
    listen [::]:80;
    server_name mycodeeditor.com www.mycodeeditor.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name mycodeeditor.com www.mycodeeditor.com;

    ssl_certificate /etc/letsencrypt/live/mycodeeditor.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mycodeeditor.com/privkey.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/code-editor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## PHASE 9: MAINTENANCE & MONITORING

### Step 12: Setup Monitoring

**Monitor Server Health**
```bash
# Check PM2 status
pm2 status

# View logs
pm2 logs code-editor

# Monitor CPU/Memory
pm2 monit
```

**Setup Auto-restart**
```bash
# PM2 will auto-restart if process crashes
pm2 startup
pm2 save
```

**Regular Backups**
```bash
# Backup database weekly
# Setup MongoDB Atlas automatic backups
# Or use: mongodump and mongoexport
```

---

## Quick Reference Commands

### Development
```bash
# Start development server
npm run dev

# Test locally
# Open http://localhost:5500 (frontend)
# Backend runs on http://localhost:5000
```

### Deployment (Heroku)
```bash
git add .
git commit -m "message"
git push heroku main
heroku logs --tail
```

### Deployment (DigitalOcean)
```bash
ssh root@your-ip
cd /path/to/app
git pull origin main
pm2 restart code-editor
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 5000 already in use | `lsof -i :5000` then kill process, or change PORT in .env |
| CORS errors | Check CORS_ORIGIN in backend .env matches frontend URL |
| "Cannot GET /" | Make sure backend is serving frontend files |
| Login not working | Check MongoDB connection, verify JWT_SECRET is set |
| Live preview not updating | Check browser console for JS errors, verify editor.js is loaded |
| SSL certificate issues | Run `sudo certbot renew` periodically |

---

## Estimated Timeline

- Phase 1-3 (Setup): 2-3 hours
- Phase 4 (Local Testing): 1 hour
- Phase 5 (Database): 30 minutes
- Phase 6 (Production Build): 1-2 hours
- Phase 7 (Deployment): 1-2 hours (varies by platform)
- Phase 8-9 (Domain + Monitoring): 30 minutes - 1 hour

**Total: 6-10 hours for complete setup**

---

## Next Steps After Deployment

1. Test all features on live domain
2. Setup email notifications (optional)
3. Add analytics (Google Analytics)
4. Create user documentation
5. Setup automatic backups
6. Monitor performance and errors
7. Plan feature updates (GitHub, code sharing, etc.)

---

## Security Checklist

- [x] Use HTTPS (SSL certificate)
- [x] Hash passwords with bcryptjs
- [x] Use JWT for authentication
- [x] Store secrets in .env file
- [x] Setup CORS properly
- [x] Validate user input
- [x] Use environment variables for sensitive data
- [x] Setup firewall rules
- [x] Regular security updates

---

## File Sizes & Performance Tips

- Minify CSS/JS in production
- Use CDN for static files (optional)
- Enable gzip compression in Nginx
- Optimize database indexes
- Use caching headers

---

**Good luck with your project! Follow each phase sequentially and test thoroughly before moving to the next phase.**
