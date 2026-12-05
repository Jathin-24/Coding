import db from './index.js';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const migrations = [
    // Users table
    `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,

    // Tools table
    `CREATE TABLE IF NOT EXISTS tools (
    id SERIAL PRIMARY KEY,
    tool_id VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    "binary" VARCHAR(100), -- Executable name for checking installation (e.g., 'psql' for PostgreSQL)
    category VARCHAR(100),
    versions JSONB NOT NULL,
    submitted_by INTEGER REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    verified_by INTEGER REFERENCES users(id),
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,

    // Create indexes
    `CREATE INDEX IF NOT EXISTS idx_tools_status ON tools(status)`,
    `CREATE INDEX IF NOT EXISTS idx_tools_category ON tools(category)`,
    `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`,

    // Schema updates (for existing tables)
    `ALTER TABLE tools ADD COLUMN IF NOT EXISTS "binary" VARCHAR(100)`,
    `ALTER TABLE tools ADD COLUMN IF NOT EXISTS icon VARCHAR(50)` // Ensure icon exists too just in case
];

async function runMigrations() {
    console.log('🚀 Running database migrations...');

    try {
        for (const migration of migrations) {
            await db.query(migration);
        }

        console.log('✅ Migrations completed successfully');

        // Create default admin user if it doesn't exist
        await createDefaultAdmin();

    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

async function createDefaultAdmin() {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@setupx.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    try {
        const existingAdmin = await db.query(
            'SELECT id FROM users WHERE email = $1',
            [adminEmail]
        );

        if (existingAdmin.rows.length === 0) {
            const passwordHash = await bcrypt.hash(adminPassword, 10);

            await db.query(
                `INSERT INTO users (email, username, password_hash, role, verified)
         VALUES ($1, $2, $3, $4, $5)`,
                [adminEmail, 'admin', passwordHash, 'admin', true]
            );

            console.log(`✅ Default admin created: ${adminEmail}`);
            console.log(`⚠️  Password: ${adminPassword} (CHANGE THIS IN PRODUCTION!)`);
        }
    } catch (error) {
        console.error('Error creating default admin:', error);
    }
}

// Run migrations if this file is executed directly
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isMainModule) {
    runMigrations().then(() => {
        console.log('Done!');
        process.exit(0);
    }).catch((error) => {
        console.error('Migration error:', error);
        process.exit(1);
    });
}

export { runMigrations };
