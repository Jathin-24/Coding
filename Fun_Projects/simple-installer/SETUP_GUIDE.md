# SetupX Full-Stack Setup Guide

## 🚀 Quick Start (Development)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and add your database URL:
- **Supabase**: Get from supabase.com → Settings → Database
- **Local**: `postgresql://postgres:password@localhost:5432/setupx`

Run migrations:
```bash
npm run db:migrate
```

Start backend:
```bash
npm run dev
```

Backend will run on `http://localhost:3000`

### 2. Frontend Setup

```bash
cd web-vite
npm install
```

The `.env` file is already configured to connect to `http://localhost:3000/api`

Start frontend:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

### 3. Test the System

1. **Register a user**: Click "Register" → Create account
2. **Login as admin**: 
   - Email: `admin@setupx.com`
   - Password: `admin123`
3. **Submit a tool**: Login as regular user → Click "Submit Tool"
4. **Approve tool**: Login as admin → Review pending → Approve
5. **Test CLI**: `setupx get <tool-name>` (tool now available!)

---

## 📦 What's Been Built

### Backend (Express + PostgreSQL)
- ✅ User authentication (JWT)
- ✅ Tool submission API
- ✅ Admin approval workflow
- ✅ Auto-sync to `registry.json`
- ✅ Database abstraction (Supabase/local)

### Frontend (React + Vite)
- ✅ User registration & login
- ✅ Multi-step tool submission wizard
- ✅ Real-time admin dashboard
- ✅ Protected routes
- ✅ Premium glassmorphic UI

### CLI (Node.js)
- ✅ Pre-installation checks
- ✅ Cross-platform support
- ✅ Reads from `registry.json`
- ✅ Ready for npm publish

---

## 🔄 The Complete Flow

```
User submits tool via website
         ↓
Saved to PostgreSQL (status: pending)
         ↓
Admin reviews in dashboard
         ↓
Admin approves
         ↓
Tool added to registry.json
         ↓
CLI automatically has access!
         ↓
`setupx get <tool>` works instantly
```

---

## 🔐 Default Credentials

**Admin Account:**
- Email: `admin@setupx.com`
- Password: `admin123`

⚠️ Change this in production via `.env`:
```env
ADMIN_EMAIL=your@email.com
ADMIN_PASSWORD=secure-password
```

---

## 🐛 Troubleshooting

### "Cannot connect to database"
- Check `DATABASE_URL` in `backend/.env`
- Ensure PostgreSQL is running (if local)
- Run migrations: `npm run db:migrate`

### "Network Error" in frontend
- Check backend is running on port 3000
- Verify `VITE_API_URL` in `web-vite/.env`

### "Unauthorized" errors
- Token might be expired (24h)
- Clear localStorage and login again

---

## 📚 API Endpoints

### Public
- `GET /api/tools` - List approved tools
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login

### Authenticated
- `POST /api/tools/submit` - Submit tool

### Admin Only
- `GET /api/admin/tools/pending` - Pending submissions
- `PUT /api/admin/tools/:id/approve` - Approve tool
- `PUT /api/admin/tools/:id/reject` - Reject tool

---

## 🚢 Next Steps: Deployment

1. **Backend**: Deploy to Render.com (free)
2. **Frontend**: Deploy to Vercel (free)
3. **Database**: Use Supabase (free tier)
4. **CLI**: Publish to npm

See `deployment_plan.md` for detailed instructions.
