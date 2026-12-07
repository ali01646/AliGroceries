export function printOrderReceipt(order, lang = 'en') {
  const win = window.open('', '_blank', 'width=480,height=700');
  if (!win) return;

  const rows = (order.items || [])
    .map(
      (i) => `
      <tr>
        <td style="padding:6px 0;">${lang === 'bn' ? i.name_bn : i.name_en} × ${i.quantity}</td>
        <td style="padding:6px 0; text-align:right;">৳${(i.unit_price * i.quantity).toLocaleString()}</td>
      </tr>`
    )
    .join('');

  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Receipt ${order.order_code}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; padding: 24px; color: #111; max-width: 400px; margin: auto; }
          h1 { margin: 0; font-size: 20px; color: #dc2626; }
          .muted { color: #666; font-size: 12px; }
          hr { border: none; border-top: 1px dashed #ccc; margin: 14px 0; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          .total { font-size: 16px; font-weight: 800; color: #dc2626; }
        </style>
      </head>
      <body>
        <h1>AliGroceries | আলী মুদিখানা</h1>
        <div class="muted">Super Shop & Daily Essentials</div>
        <hr />
        <div style="font-size:13px;">
          <div><strong>Order:</strong> ${order.order_code}</div>
          <div><strong>Customer:</strong> ${order.customer_name} (${order.customer_phone || ''})</div>
          ${order.delivery_zone ? `<div><strong>Zone:</strong> ${order.delivery_zone}</div>` : ''}
          ${order.delivery_address ? `<div><strong>Address:</strong> ${order.delivery_address}</div>` : ''}
          <div><strong>Slot:</strong> ${order.delivery_slot || 'Express'}</div>
          <div><strong>Payment:</strong> ${(order.payment_method || 'cod').toUpperCase()} (${order.payment_status === 'paid' ? 'Paid' : 'Unpaid'})</div>
          ${order.transaction_id ? `<div><strong>Transaction ID:</strong> ${order.transaction_id}</div>` : ''}
        </div>
        <hr />
        <table>${rows}</table>
        <hr />
        <table>
          <tr><td>Subtotal</td><td style="text-align:right;">৳${Number(order.subtotal).toLocaleString()}</td></tr>
          ${order.discount > 0 ? `<tr><td>Discount</td><td style="text-align:right;">-৳${Number(order.discount).toLocaleString()}</td></tr>` : ''}
          <tr><td>Delivery Fee</td><td style="text-align:right;">${order.delivery_fee === 0 ? 'Free' : `৳${order.delivery_fee}`}</td></tr>
          <tr class="total"><td style="padding-top:8px;">Total</td><td style="padding-top:8px;text-align:right;">৳${Number(order.total).toLocaleString()}</td></tr>
        </table>
        <hr />
        <div class="muted" style="text-align:center;">Thank you for shopping at AliGroceries!</div>
        <script>window.print();</script>
      </body>
    </html>
  `);
  win.document.close();
}
