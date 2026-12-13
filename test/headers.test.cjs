const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

test('deployment sends MIME and referrer guards without blocking embedding', () => {
  const { headers } = JSON.parse(fs.readFileSync(path.join(__dirname, '../vercel.json')));
  const all = headers.find((item) => item.source === '/(.*)');
  const values = Object.fromEntries(all.headers.map(({ key, value }) => [
    key.toLowerCase(), value,
  ]));
  assert.equal(values['x-content-type-options'], 'nosniff');
  assert.equal(values['referrer-policy'], 'strict-origin-when-cross-origin');
  assert.equal(values['x-frame-options'], undefined);
  assert.doesNotMatch(values['content-security-policy'] || '', /frame-ancestors/);
});

test('Vercel requires lint and tests before publishing the editor', () => {
  const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../vercel.json')));
  assert.equal(config.buildCommand, 'npm run lint && npm test && npm run build');
  for (const rule of config.headers) assert.deepEqual(Object.keys(rule).sort(), ['headers', 'source']);
});
