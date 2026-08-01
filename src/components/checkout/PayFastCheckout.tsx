import React, { useState } from 'react';
import './PayFastCheckout.css';

type Props = {
    amount: number; // in ZAR cents (e.g., 1999 = R19.99)
    itemName: string;
    itemDescription?: string;
    email: string;
    onSuccess?: () => void;
};

export const PayFastCheckout: React.FC<Props> = ({
    amount,
    itemName,
    itemDescription,
    email,
    onSuccess,
}) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleBuy = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/api/payfast/create-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount,
                    item_name: itemName,
                    item_description: itemDescription || itemName,
                    email,
                }),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || 'Failed to create payment');
            }

            const data = await res.json();

            // Build hidden form and submit to PayFast
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = data.url;
            Object.entries(data.params).forEach(([k, v]) => {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = k;
                input.value = v as string;
                form.appendChild(input);
            });
            document.body.appendChild(form);
            form.submit();

            // Optional: call onSuccess after redirect (won't run until user returns)
            if (onSuccess) onSuccess();
        } catch (e: any) {
            console.error(e);
            setError(e?.message || 'Unexpected error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="payfast-checkout-card">
            <h2 className="title">Pay with PayFast</h2>
            {error && <p className="error">{error}</p>}
            <button
                className="payfast-btn"
                disabled={loading}
                onClick={handleBuy}
            >
                {loading ? 'Redirecting…' : 'Pay Now'}
            </button>
        </div>
    );
};
