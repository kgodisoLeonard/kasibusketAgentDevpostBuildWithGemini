import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env.local') });

const router = express.Router();

// PayFast sandbox URL (use live URL in production)
const PAYFAST_URL = process.env.PAYFAST_SANDBOX === 'true'
    ? 'https://sandbox.payfast.co.za/eng/process'
    : 'https://www.payfast.co.za/eng/process';

/**
 * Helper to build the PayFast data string in alphabetical order
 */
function buildDataString(data) {
    const sortedKeys = Object.keys(data).sort();
    const parts = sortedKeys.map((k) => `${k}=${encodeURIComponent(data[k])}`);
    return parts.join('&');
}

/**
 * POST /api/payfast/create-payment
 * Body: { amount, item_name, item_description, email }
 * Returns: { url, params } – the front‑end will auto‑submit a form.
 */
router.post('/create-payment', (req, res) => {
    const { amount, item_name, item_description, email } = req.body;
    if (!amount || !item_name || !email) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const data = {
        merchant_id: process.env.PAYFAST_MERCHANT_ID,
        merchant_key: process.env.PAYFAST_MERCHANT_KEY,
        return_url: process.env.PAYFAST_RETURN_URL,
        cancel_url: process.env.PAYFAST_CANCEL_URL,
        notify_url: process.env.PAYFAST_NOTIFY_URL,
        amount: Number(amount).toFixed(2), // ZAR with 2 decimals
        item_name,
        item_description: item_description || item_name,
        email,
        // optional passphrase – include if set
        ...(process.env.PAYFAST_PASSPHRASE ? { passphrase: process.env.PAYFAST_PASSPHRASE } : {}),
    };

    // Build signature (md5 of data string + merchant_key)
    const dataString = buildDataString(data);
    const signature = crypto
        .createHash('md5')
        .update(dataString + `&merchant_key=${process.env.PAYFAST_MERCHANT_KEY}`)
        .digest('hex');

    const params = { ...data, signature };

    // Return the URL and params; front‑end will POST via hidden form.
    res.json({ url: PAYFAST_URL, params });
});

/**
 * POST /api/payfast/webhook
 * PayFast sends a POST with many fields + pf_signature.
 * We verify the signature and then mark the order as paid.
 */
router.post('/webhook', express.urlencoded({ extended: false }), async (req, res) => {
    const received = req.body;
    const receivedSignature = received.pf_signature;
    if (!receivedSignature) {
        return res.status(400).send('Missing signature');
    }

    // Remove signature from data before building string
    const { pf_signature, ...data } = received;

    // Build string in alphabetical order (same as PayFast docs)
    const dataString = buildDataString(data);
    const expectedSignature = crypto
        .createHash('md5')
        .update(dataString + `&merchant_key=${process.env.PAYFAST_MERCHANT_KEY}`)
        .digest('hex');

    if (expectedSignature !== receivedSignature) {
        console.warn('⚠️ PayFast webhook signature mismatch');
        return res.status(400).send('Invalid signature');
    }

    // At this point the payment is verified. You can update your DB.
    // Example payload fields: payment_status, amount_gross, m_payment_id, pf_payment_id, custom_str1 etc.
    console.log('✅ PayFast payment verified', received);

    // TODO: Update order in DB – placeholder
    // await db.prepare('UPDATE orders SET paid = 1, gateway = ?, gateway_payment_id = ? WHERE id = ?')
    //   .run('payfast', received.pf_payment_id, received.m_payment_id);

    // Respond with 200 OK so PayFast knows we processed it.
    res.send('OK');
});

export default router;
