# SetupX Backend Setup Guide

## Quick Start

### Option 1: Using Supabase (Recommended for Production)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Copy your connection string from Settings → Database

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```

3. **Configure .env**
   ```env
   DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   JWT_SECRET=your-random-secret-key
   PORT=3000
   CORS_ORIGIN=http://localhost:5173
   ADMIN_EMAIL=admin@setupx.com
   ADMIN_PASSWORD=admin123
   ```

4. **Run Migrations**
   ```bash
   npm run db:migrate
   ```

5. **Start Server**
   ```bash
   npm run dev
   ```

### Option 2: Using Local PostgreSQL

1. **Install PostgreSQL**
   - Windows: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
   - Mac: `brew install postgresql`
   - Linux: `sudo apt install postgresql`

2. **Create Database**
   ```bash
   psql -U postgres
   CREATE DATABASE setupx;
   \q
   ```

3. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```

4. **Configure .env**
   ```env
   DATABASE_URL=postgresql://postgres:password@localhost:5432/setupx
   JWT_SECRET=your-random-secret-key
   PORT=3000
   CORS_ORIGIN=http://localhost:5173
   ```

5. **Run Migrations & Start**
   ```bash
   npm run db:migrate
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login

### Tools (Public)
- `GET /api/tools` - Get all approved tools
- `GET /api/tools/:id` - Get specific tool

### Tools (Authenticated)
- `POST /api/tools/submit` - Submit new tool

### Admin (Admin Only)
- `GET /api/admin/tools/pending` - Get pending submissions
- `PUT /api/admin/tools/:id/approve` - Approve tool
- `PUT /api/admin/tools/:id/reject` - Reject tool

## Testing the API

### Register a User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "testuser",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@setupx.com",
    "password": "admin123"
  }'
```

### Submit a Tool (with token)
```bash
curl -X POST http://localhost:3000/api/tools/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "tool_id": "rust",
    "name": "Rust",
    "description": "Systems programming language",
    "icon": "🦀",
    "category": "Languages",
    "versions": [{
      "version": "1.75.0",
      "commands": {
        "win32": "winget install Rustlang.Rust.MSVC --silent",
        "darwin": "brew install rust",
        "linux": "curl --proto =https --tlsv1.2 -sSf https://sh.rustup.rs | sh"
      }
    }]
  }'
```

## Switching Between Supabase and Local

Simply change the `DATABASE_URL` in your `.env` file:

**Supabase:**
```env
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
```

**Local:**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/setupx
```

No code changes needed! The database abstraction layer handles both automatically.

## Default Admin Account

- **Email**: admin@setupx.com
- **Password**: admin123

⚠️ **IMPORTANT**: Change this password in production!

## Troubleshooting

### "Connection refused"
- Check if PostgreSQL is running
- Verify DATABASE_URL is correct

### "relation does not exist"
- Run migrations: `npm run db:migrate`

### "JWT malformed"
- Check JWT_SECRET is set in .env
- Token might be expired (24h expiry)
