import express from 'express';
import { body, validationResult } from 'express-validator';
import db from '../db/index.js';
import { authMiddleware } from '../middleware/auth.js';

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __dirname = dirname(fileURLToPath(import.meta.url));

const registryPath = join(__dirname, '../../../cli-node/src/registry.json');

function getRegistry() {
    try {
        const content = readFileSync(registryPath, 'utf-8');
        return JSON.parse(content);
    } catch (e) {
        return {};
    }
}

// Get all approved tools (public)
router.get('/', async (req, res) => {
    try {
        const result = await db.query(
            `SELECT tool_id, name, description, icon, category, "binary", versions, created_at
       FROM tools WHERE status = 'approved' ORDER BY name`
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching tools:', error);
        res.status(500).json({ error: 'Failed to fetch tools' });
    }
});

// Get specific tool (public)
router.get('/:id', async (req, res) => {
    try {
        const result = await db.query(
            `SELECT tool_id, name, description, icon, category, "binary", versions, created_at
       FROM tools WHERE tool_id = $1 AND status = 'approved'`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Tool not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching tool:', error);
        res.status(500).json({ error: 'Failed to fetch tool' });
    }
});


// Check tool availability (public)
router.get('/check/:id', async (req, res) => {
    const toolId = req.params.id.toLowerCase();

    try {
        // Check DB
        const dbResult = await db.query('SELECT id FROM tools WHERE tool_id = $1', [toolId]);
        if (dbResult.rows.length > 0) {
            return res.json({ available: false, reason: 'Already exists in pending/approved tools' });
        }

        // Check Registry
        const registry = getRegistry();
        if (registry[toolId]) {
            return res.json({ available: false, reason: 'Already exists in core registry' });
        }

        res.json({ available: true });
    } catch (error) {
        console.error('Error checking availability:', error);
        res.status(500).json({ error: 'Check failed' });
    }
});

// Submit new tool (authenticated users only)
router.post('/submit',
    authMiddleware,
    body('tool_id').matches(/^[a-z0-9-]+$/),
    body('name').notEmpty(),
    body('description').notEmpty(),
    body('category').notEmpty(),
    body('versions').isArray(),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { tool_id, name, description, icon, category, binary, versions } = req.body;

        try {
            // Check if tool_id already exists
            const existing = await db.query(
                'SELECT id FROM tools WHERE tool_id = $1',
                [tool_id]
            );

            if (existing.rows.length > 0) {
                return res.status(400).json({ error: 'Tool ID already exists' });
            }

            // Check if tool_id exists in registry.json (default tools)
            const registry = getRegistry();
            if (registry[tool_id]) {
                return res.status(400).json({ error: 'Tool ID already exists in registry' });
            }

            const result = await db.query(
                `INSERT INTO tools (tool_id, name, description, icon, category, "binary", versions, submitted_by, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
                [tool_id, name, description, icon || '📦', category, binary || tool_id, JSON.stringify(versions), req.user.id, 'pending']
            );

            res.status(201).json({
                message: 'Tool submitted successfully. Awaiting admin approval.',
                tool: result.rows[0]
            });
        } catch (error) {
            console.error('Error submitting tool:', error);
            res.status(500).json({ error: 'Failed to submit tool' });
        }
    }
);

export default router;
