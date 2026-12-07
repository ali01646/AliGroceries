import crypto from 'node:crypto';

export const PAYMENT_MODE = process.env.PAYMENT_MODE || 'demo';

/**
 * Verifies a payment request.
 * In 'demo' mode (default), simulates real bKash/Nagad/Card gateway verification
 * without charging any real money.
 *
 * To switch a client to production ('live'), set PAYMENT_MODE=live and plug in
 * SSLCommerz / bKash / Stripe verification inside the 'live' branch.
 */
export async function verifyGatewayPayment({ method, amount, provider, details = {}, simulate }) {
  if (method === 'cod') {
    return {
      verified: true,
      payment_status: 'unpaid',
      transaction_id: null,
      provider: 'cod',
      mode: PAYMENT_MODE,
    };
  }

  if (PAYMENT_MODE === 'demo') {
    if (simulate === 'fail') {
      return {
        verified: false,
        error: 'Simulated payment declined by sandbox gateway',
      };
    }

    if (method === 'bkash') {
      const phone = String(details.phone || '').trim();
      const otp = String(details.otp || '').trim();
      const pin = String(details.pin || '').trim();
      if (phone.length < 10 || otp.length < 4 || pin.length < 4) {
        return {
          verified: false,
          error: 'Valid mobile number, 4+ digit OTP, and PIN are required',
        };
      }
    }

    if (method === 'card') {
      const cardNumber = String(details.cardNumber || '').replace(/\s+/g, '');
      const expiry = String(details.expiry || '').trim();
      const cvv = String(details.cvv || '').trim();
      if (cardNumber.length < 12 || !expiry || cvv.length < 3) {
        return {
          verified: false,
          error: 'Valid card number, expiry (MM/YY), and CVV are required',
        };
      }
    }

    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const prefix = (provider || method).toUpperCase().slice(0, 5);
    const transaction_id = `TXN-DEMO-${prefix}-${suffix}`;

    return {
      verified: true,
      payment_status: 'paid',
      transaction_id,
      provider: provider || method,
      amount: Number(amount),
      mode: 'demo',
    };
  }

  // Placeholder for live gateway integration (SSLCommerz / bKash / Stripe)
  throw new Error('Live payment gateway credentials are not configured yet');
}
