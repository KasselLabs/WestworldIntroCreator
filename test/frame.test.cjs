const assert = require('node:assert/strict');
const test = require('node:test');

test('amount messages target the configured checkout origin', async () => {
  const { postAmount } = await import('../src/js/api/paymentFrame.js');
  const messages = [];
  const target = { postMessage: (...args) => messages.push(args) };
  postAmount(null, 10);
  postAmount({ src: '', contentWindow: target }, 10);
  postAmount({ src: 'https://checkout.example.invalid/?embed=true', contentWindow: target }, 20);
  assert.deepEqual(messages, [
    [{ action: 'setAmount', payload: 20 }, 'https://checkout.example.invalid'],
  ]);
});

test('purchase analytics require the payment frame, its origin and valid amounts', async () => {
  const { purchaseEvent } = await import('../src/js/api/paymentFrame.js');
  const origin = 'https://checkout.example.invalid';
  const source = {};
  const frame = { src: origin + '/pay/', contentWindow: source };
  const data = {
    type: 'payment',
    action: 'success',
    payload: { finalAmount: 25, currency: 'USD', email: 'private@example.invalid' },
  };
  const event = { origin, source, data };
  assert.deepEqual(purchaseEvent(frame, event), { event: 'purchase', value: 25, currency: 'USD' });
  assert.equal(purchaseEvent(null, event), null);
  assert.equal(purchaseEvent(frame, { ...event, source: {} }), null);
  assert.equal(purchaseEvent(frame, { ...event, origin: 'https://other.example.invalid' }), null);
  assert.equal(purchaseEvent(frame, { ...event, data: {} }), null);
  assert.equal(purchaseEvent(frame, { ...event, data: { ...data, payload: {} } }), null);
  assert.equal(purchaseEvent(frame, { ...event, data: { ...data, payload: null } }), null);
});
