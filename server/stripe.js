import express from 'express';

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ service: 'stripe', status: 'ok' });
});

router.post('/create-payment', (req, res) => {
  res.status(501).json({ error: 'Stripe integration is not configured yet.' });
});

export default router;
