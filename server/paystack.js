import express from 'express';

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ service: 'paystack', status: 'ok' });
});

router.post('/initialize', (req, res) => {
  res.status(501).json({ error: 'Paystack integration is not configured yet.' });
});

export default router;
