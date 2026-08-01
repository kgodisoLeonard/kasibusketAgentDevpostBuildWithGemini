const formatCurrency = (amount) => `R${Number(amount || 0).toFixed(2)}`;

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export function buildInvoicePayload({ order, owner, shop }) {
  const invoiceNumber = `INV-${String(order?.orderId || '0001').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`;
  const subtotal = Number(order?.subtotal || 0);
  const interest = Number(order?.interest || 0);
  const total = Number(order?.total || subtotal + interest);
  const items = Array.isArray(order?.items) ? order.items : [];

  return {
    invoiceNumber,
    issuedAt: new Date().toLocaleString('en-ZA', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }),
    ownerName: owner?.fullName || owner?.username || 'Owner',
    ownerEmail: owner?.email || '',
    shopName: shop?.shopName || shop?.name || 'KasiBusket Shop',
    shopAddress: shop?.address || shop?.location || 'Local delivery address',
    orderId: order?.orderId || 'N/A',
    paymentMethod: order?.paymentMethod || 'CASH',
    subtotal,
    interest,
    total,
    items: items.map((item) => ({
      name: item?.product?.name || item?.name || 'Item',
      quantity: item?.quantity || 1,
      unitPrice: Number(item?.product?.price || 0),
      lineTotal: Number((item?.product?.price || 0) * (item?.quantity || 1))
    }))
  };
}

export function generateInvoiceHtml(payload) {
  const rows = payload.items.length
    ? payload.items.map((item) => `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${item.quantity}</td>
          <td>${formatCurrency(item.unitPrice)}</td>
          <td>${formatCurrency(item.lineTotal)}</td>
        </tr>`).join('')
    : `<tr><td colspan="4">No items listed</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(payload.invoiceNumber)}</title>
    <style>
      body { font-family: Arial, sans-serif; color: #1f2937; margin: 24px; }
      .card { border: 1px solid #d1d5db; border-radius: 12px; padding: 24px; }
      .header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 20px; }
      .muted { color: #6b7280; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; }
      th, td { border-bottom: 1px solid #e5e7eb; padding: 10px; text-align: left; }
      .totals { margin-top: 16px; width: 280px; margin-left: auto; }
      .totals td { border: none; padding: 6px 0; }
      .highlight { font-weight: 700; color: #166534; }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="header">
        <div>
          <h1>${escapeHtml(payload.shopName)}</h1>
          <p class="muted">${escapeHtml(payload.shopAddress)}</p>
          <p class="muted">Owner: ${escapeHtml(payload.ownerName)}</p>
        </div>
        <div style="text-align: right;">
          <h2>Invoice</h2>
          <p><strong>${escapeHtml(payload.invoiceNumber)}</strong></p>
          <p class="muted">Issued: ${escapeHtml(payload.issuedAt)}</p>
        </div>
      </div>

      <p><strong>Order:</strong> ${escapeHtml(payload.orderId)}</p>
      <p><strong>Payment method:</strong> ${escapeHtml(payload.paymentMethod)}</p>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Unit price</th>
            <th>Line total</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <table class="totals">
        <tr><td>Subtotal</td><td>${formatCurrency(payload.subtotal)}</td></tr>
        <tr><td>Interest</td><td>${formatCurrency(payload.interest)}</td></tr>
        <tr class="highlight"><td>Total</td><td>${formatCurrency(payload.total)}</td></tr>
      </table>
    </div>
  </body>
</html>`;
}
