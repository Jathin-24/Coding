import express from 'express';
import db from '../db/index.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import { writeFileSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __dirname = dirname(fileURLToPath(import.meta.url));

// All admin routes require authentication + admin role
router.use(authMiddleware, adminMiddleware);

// Get pending submissions
router.get('/tools/pending', async (req, res) => {
    try {
        const result = await db.query(
            `SELECT t.*, u.username as submitted_by_username
       FROM tools t
       LEFT JOIN users u ON t.submitted_by = u.id
       WHERE t.status = 'pending'
       ORDER BY t.created_at DESC`
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching pending tools:', error);
        res.status(500).json({ error: 'Failed to fetch pending tools' });
    }
});

// Approve tool
router.put('/tools/:id/approve', async (req, res) => {
    try {
        // Get the tool
        const toolResult = await db.query(
            'SELECT * FROM tools WHERE id = $1',
            [req.params.id]
        );

        if (toolResult.rows.length === 0) {
            return res.status(404).json({ error: 'Tool not found' });
        }

        const tool = toolResult.rows[0];

        // Update status in database
        await db.query(
            `UPDATE tools SET status = 'approved', verified_by = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
            [req.user.id, req.params.id]
        );

        // Add to registry.json
        await addToRegistry(tool);

        res.json({ message: 'Tool approved and added to registry' });
    } catch (error) {
        console.error('Error approving tool:', error);
        res.status(500).json({ error: 'Failed to approve tool' });
    }
});

// Reject tool
router.put('/tools/:id/reject', async (req, res) => {
    const { reason } = req.body;

    try {
        await db.query(
            `UPDATE tools SET status = 'rejected', verified_by = $1, rejection_reason = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
            [req.user.id, reason, req.params.id]
        );

        res.json({ message: 'Tool rejected' });
    } catch (error) {
        console.error('Error rejecting tool:', error);
        res.status(500).json({ error: 'Failed to reject tool' });
    }
});

// Helper function to add tool to registry.json
async function addToRegistry(tool) {
    const registryPath = join(__dirname, '../../../cli-node/src/registry.json');

    try {
        const fileContent = readFileSync(registryPath, 'utf-8');
        const registryData = JSON.parse(fileContent);

        // Add new tool
        // Transform versions to match CLI schema (commands -> scripts { install: cmd })
        const transformedVersions = tool.versions.map(v => {
            const scripts = {};
            if (v.commands) {
                Object.entries(v.commands).forEach(([platform, cmd]) => {
                    if (cmd) {
                        scripts[platform] = { install: cmd };
                    }
                });
            }
            return {
                version: v.version,
                recommended: true, // Default to recommended for now
                scripts: scripts.win32 ? scripts : (v.scripts || {}) // Use transformed scripts or existing
            };
        });

        registryData[tool.tool_id] = {
            name: tool.name,
            description: tool.description,
            icon: tool.icon,
            category: tool.category,
            binary: tool.binary, // Add custom binary name
            versions: transformedVersions
        };

        // Write back to file
        writeFileSync(registryPath, JSON.stringify(registryData, null, 2));
        console.log(`✅ Added ${tool.name} to registry.json`);
    } catch (error) {
        console.error('Error updating registry.json:', error);
        throw error;
    }
}

export default router;
