function checkoutOrigin(frame) {
  if (!frame || !frame.contentWindow) return null;
  try {
    const { origin, protocol } = new URL(frame.src);
    return 'https:' === protocol || ('development' === process.env.NODE_ENV && 'http:' === protocol)
      ? origin
      : null;
  } catch (error) {
    return null;
  }
}

export function postAmount(frame, amount) {
  const origin = checkoutOrigin(frame);
  if (!origin) return;
  frame.contentWindow.postMessage({ action: 'setAmount', payload: amount }, origin);
}

export function purchaseEvent(frame, event) {
  const origin = checkoutOrigin(frame);
  if (!origin || event.origin !== origin || event.source !== frame.contentWindow) return null;

  const { data } = event;
  if (!data || 'payment' !== data.type || 'success' !== data.action || !data.payload) return null;
  const { finalAmount, currency } = data.payload;
  if (!Number.isFinite(finalAmount) || finalAmount < 0) return null;
  if ('string' !== typeof currency || !/^[a-z]{3}$/i.test(currency)) return null;

  return { event: 'purchase', value: finalAmount, currency };
}
