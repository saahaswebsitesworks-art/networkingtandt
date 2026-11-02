// Payment options shown at checkout.
//
//  - full      : pay the whole fare now, nothing left for the driver
//  - advance25 : pay 25% now to lock the booking, balance to the driver
//  - later     : pay nothing now, settle with the driver after the ride
//
// The two paid options go through Razorpay. "later" needs no payment gateway.

export const PAYMENT_OPTIONS = [
  {
    id: 'full',
    label: 'Pay 100% now',
    pct: 1,
    tagline: 'Full advance',
    desc: 'Pay the full fare now. Nothing to pay the driver.',
  },
  {
    id: 'advance25',
    label: 'Pay 25% now',
    pct: 0.25,
    tagline: '25% advance',
    desc: 'Lock your ride with a 25% advance. Pay the balance to the driver.',
  },
  {
    id: 'later',
    label: 'Pay after ride',
    pct: 0,
    tagline: '0 advance',
    desc: 'Book now, pay the driver by cash or UPI after your trip.',
  },
];

// Razorpay charges ~2% per transaction. We pass that on by quietly folding it
// into the amount collected online — it's never shown as a separate line, so
// the customer just sees one "pay now" figure. Pay-after-ride has no fee.
export const GATEWAY_FEE_RATE = 0.02;

export function getPaymentOption(id) {
  // Unknown ids fall back to "later" (no payment) — never assume money was paid.
  return (
    PAYMENT_OPTIONS.find((o) => o.id === id) ||
    PAYMENT_OPTIONS.find((o) => o.id === 'later')
  );
}

/**
 * Given a GST-inclusive total and a payment option id, work out how much is
 * due now (online, gateway fee folded in) and how much is left for the driver.
 */
export function paymentBreakdown(total, optionId) {
  const option = getPaymentOption(optionId);
  const baseTotal = Math.max(0, Math.round(Number(total) || 0));
  const payNowBase = Math.round(baseTotal * option.pct);
  const balance = Math.max(0, baseTotal - payNowBase);
  // Gateway fee is added only to the part paid online.
  const payNow = option.pct > 0 ? Math.round(payNowBase * (1 + GATEWAY_FEE_RATE)) : 0;
  const gatewayFee = payNow - payNowBase;

  let status = 'not_paid';
  if (option.pct >= 1) status = 'paid';
  else if (option.pct > 0) status = 'advance_paid';

  return {
    optionId: option.id,
    label: option.label,
    pct: option.pct,
    baseTotal, // fare incl. GST, before any gateway fee
    total: payNow + balance, // what the customer pays overall with this option
    payNow, // amount collected online now (INR, fee included)
    balance, // amount to pay the driver (INR)
    gatewayFee, // internal only — never shown to the customer
    status, // paymentStatus to store on the booking
    requiresPayment: option.pct > 0,
  };
}
