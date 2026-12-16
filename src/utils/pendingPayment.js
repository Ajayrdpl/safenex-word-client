/**
 * A USDT payment that was sent but is not credited yet. It is kept in this browser
 * so it can still be verified if the page closes or the connection drops.
 */
export const PENDING_PAYMENT_KEY = "pendingPayment";
const CHANGED = "pendingPaymentChanged";

export const getPendingPayment = (account) => {
  try {
    const pending = JSON.parse(localStorage.getItem(PENDING_PAYMENT_KEY));
    return pending && pending.account === account?.toLowerCase() ? pending : null;
  } catch {
    return null;
  }
};

export const setPendingPayment = (pending) => {
  if (pending) localStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(pending));
  else localStorage.removeItem(PENDING_PAYMENT_KEY);
  window.dispatchEvent(new Event(CHANGED));
};

export const onPendingPaymentChange = (callback) => {
  window.addEventListener(CHANGED, callback);
  return () => window.removeEventListener(CHANGED, callback);
};
