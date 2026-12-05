# CloudVault - Cloud File Storage SaaS Platform

![CloudVault Logo](https://via.placeholder.com/150x50/3B82F6/FFFFFF?text=CloudVault)

A comprehensive cloud file storage and management SaaS platform built with modern web technologies. Features include intelligent AI-powered file organization, real-time collaboration, secure sharing, and enterprise-grade security.

## 🌟 Features

### Core Features
- **🗂️ Intelligent File Organization** - AI-powered automatic categorization and tagging
- **☁️ Cloud Storage** - Secure, scalable file storage with multiple provider support
- **🔄 Real-time Sync** - Cross-device synchronization
- **🤝 Collaboration** - Real-time file collaboration and commenting
- **🔗 Secure Sharing** - Password-protected, expirable file sharing
- **👥 Team Workspaces** - Collaborative team environments
- **🔍 Advanced Search** - Powerful search with filters and metadata
- **📱 Multi-platform** - Web, desktop, and mobile applications

### Security & Compliance
- **🔒 End-to-end Encryption** - Data encrypted at rest and in transit
- **🛡️ Multi-factor Authentication** - Enhanced account security
- **👤 Role-based Access Control** - Granular permissions management
- **📋 Audit Logging** - Comprehensive activity tracking
- **🏢 Enterprise Compliance** - SOC 2, GDPR, HIPAA ready

### Advanced Features
- **🤖 AI-powered Features** - Automatic tagging, OCR, content analysis
- **📊 Analytics Dashboard** - Usage insights and reporting
- **🔌 API Access** - RESTful API for integrations
- **💳 Subscription Management** - Multiple tier support with Stripe integration
- **📧 Email Notifications** - Activity alerts and updates

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- Tanstack Query
- React Hook Form + Zod

**Backend:**
- Node.js + Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis (caching & sessions)
- JWT Authentication

**Infrastructure:**
- Docker containerization
- Cloud storage (AWS S3/Local)
- Rate limiting & security middleware
- Comprehensive error handling

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database (or use Prisma's managed database)
- Redis (optional for caching)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CloudVault
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Backend Setup

1. **Environment Configuration**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your configuration
   ```

2. **Database Setup**
   ```bash
   # Option 1: Use Prisma's managed database (recommended for development)
   npx prisma dev

   # Option 2: Use your own PostgreSQL database
   # Update DATABASE_URL in .env to your PostgreSQL connection string
   ```

3. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

4. **Run Database Migrations**
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Start Backend Server**
   ```bash
   npm run dev
   ```

The backend server will be available at `http://localhost:5000`

### Frontend Setup

1. **Environment Configuration**
   ```bash
   cd frontend
   # Create .env.local with your configuration (will be created next)
   ```

2. **Start Frontend Development Server**
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## 📁 Project Structure

```
CloudVault/
├── backend/                 # Node.js backend API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Data models (Prisma)
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   └── server.ts       # Main server file
│   ├── prisma/             # Database schema and migrations
│   ├── uploads/            # File upload directory
│   └── package.json
├── frontend/               # Next.js frontend application
│   ├── src/
│   │   ├── app/           # Next.js app router pages
│   │   ├── components/    # React components
│   │   ├── lib/          # Utility libraries
│   │   ├── hooks/        # Custom React hooks
│   │   └── types/        # TypeScript types
│   └── package.json
└── README.md
```

## 🔧 Configuration

### Backend Environment Variables (.env)
```env
# Database
DATABASE_URL="your-database-url"

# Server
PORT=5000
NODE_ENV=development

# Security
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
ENCRYPTION_KEY=your-encryption-key

# File Storage
STORAGE_PROVIDER=local  # or 's3'
MAX_FILE_SIZE=104857600  # 100MB

# External Services (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
STRIPE_SECRET_KEY=your-stripe-key
OPENAI_API_KEY=your-openai-key
```

### Frontend Environment Variables (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📦 Deployment

### Backend Deployment
1. Build the application: `npm run build`
2. Set production environment variables
3. Run database migrations: `npx prisma migrate deploy`
4. Start the server: `npm start`

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to your preferred platform (Vercel, Netlify, etc.)

## 🔐 Security Features

- **Encryption**: All data encrypted at rest and in transit
- **Authentication**: JWT with refresh tokens, MFA support
- **Authorization**: Role-based access control (RBAC)
- **Rate Limiting**: API rate limiting and DDoS protection
- **Input Validation**: Comprehensive request validation
- **Audit Logging**: Complete activity tracking
- **CSRF Protection**: Cross-site request forgery prevention

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh token

### Files
- `GET /api/files` - List files
- `POST /api/files` - Upload files
- `GET /api/files/:id` - Get file details
- `PUT /api/files/:id` - Update file
- `DELETE /api/files/:id` - Delete file

### Folders
- `GET /api/folders` - List folders
- `POST /api/folders` - Create folder
- `PUT /api/folders/:id` - Update folder
- `DELETE /api/folders/:id` - Delete folder

### Sharing
- `POST /api/shares` - Create share link
- `GET /api/shares/:token` - Access shared file
- `DELETE /api/shares/:id` - Revoke share

For complete API documentation, visit `/api/docs` when the server is running.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm test`
5. Commit changes: `git commit -m 'Add amazing feature'`
6. Push to branch: `git push origin feature/amazing-feature`
7. Open a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📧 Email: support@cloudvault.com
- 📞 Phone: +1 (555) 123-4567
- 💬 Discord: [Join our community](https://discord.gg/cloudvault)
- 📚 Documentation: [docs.cloudvault.com](https://docs.cloudvault.com)

## 🗺️ Roadmap

### Phase 1 (Current) - MVP
- [x] Basic authentication system
- [x] File upload/download functionality
- [x] Simple file organization
- [x] Basic web application
- [x] Secure file sharing

### Phase 2 - Core Features
- [ ] AI-powered file categorization
- [ ] Advanced search functionality
- [ ] Mobile applications
- [ ] Real-time collaboration
- [ ] Payment integration

### Phase 3 - Advanced Features
- [ ] Desktop applications
- [ ] API development
- [ ] Enterprise features
- [ ] Advanced security features
- [ ] Analytics dashboard

### Phase 4 - Scale & Optimize
- [ ] Performance optimization
- [ ] Advanced integrations
- [ ] Compliance certifications
- [ ] International expansion
- [ ] AI/ML enhancements

## 🏆 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework for production
- [Prisma](https://prisma.io/) - Next-generation ORM
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Express.js](https://expressjs.com/) - Fast, unopinionated web framework

---

**Built with ❤️ by the CloudVault Team**
