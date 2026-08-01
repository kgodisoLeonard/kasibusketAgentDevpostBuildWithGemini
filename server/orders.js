import express from 'express';
import { db, usePostgres } from './server.js';

const router = express.Router();

// GET /api/orders/:id – fetch order details
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        if (usePostgres) {
            const result = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
            return res.json(result.rows[0] || null);
        } else {
            const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
            return res.json(order || null);
        }
    } catch (err) {
        console.error('Order lookup error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
