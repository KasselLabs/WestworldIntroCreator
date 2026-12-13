const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const secret = 'private-opening-code';
const base = 'https://example.invalid/api';
const body = { email: 'fixture@example.invalid', text: secret };

test('concurrent requests have independent retries, preserve their base and response', async () => {
  const { default: Http } = await import('../src/js/api/Http.js');
  const client = Http(base);
  const attempts = new Map();
  client.defaults.adapter = async (config) => {
    assert.equal(config.baseURL, base);
    assert.equal(config.timeout, 20000);
    assert.deepEqual(JSON.parse(config.data), body);
    const count = 1 + (attempts.get(config.url) || 0);
    attempts.set(config.url, count);
    if (count < 4) {
      throw Object.assign(new Error('temporary'), { config, response: { status: 503 } });
    }
    return { data: 'ok', status: 200, headers: {}, config };
  };
  const replies = await Promise.all(['/one', '/two'].map((url) => client.put(url, body)));
  assert.deepEqual(replies.map((r) => r.data), ['ok', 'ok']);
  assert.deepEqual([...attempts.values()], [4, 4]);
});

test('a failed request reports only a bounded status, never request or response data', async () => {
  const { default: Http } = await import('../src/js/api/Http.js');
  const reports = [];
  global.Raven = {
    captureException: (error) => reports.push(error.message),
    captureBreadcrumb: (crumb) => reports.push(crumb),
  };
  try {
    const client = Http(base);
    let calls = 0;
    client.defaults.adapter = async (config) => {
      calls += 1;
      throw Object.assign(new Error(secret), {
        config,
        response: { status: 503, data: body, headers: { Authorization: secret } },
      });
    };
    await assert.rejects(client.post('/save', body), (e) => e.message === secret);
    assert.equal(calls, 4);
    assert.deepEqual(reports, ['HTTP 503']);
    assert.equal(JSON.stringify(reports).includes(secret), false);
    calls = 0;
    client.defaults.adapter = async (config) => {
      calls += 1;
      throw Object.assign(new Error(secret), { config, response: { status: 400 } });
    };
    await assert.rejects(client.get('/status'));
    assert.equal(calls, 1);
  } finally {
    delete global.Raven;
  }
});

test('telemetry excludes links, form content, identifiers and error text', async () => {
  const { safeEvent, safeRoute } = await import('../src/js/extras/telemetry.js');
  const payload = safeEvent({
    project: '42',
    exception: { values: [{
      type: 'TypeError',
      value: secret,
      stacktrace: { frames: [{
        filename: base + '/app.js#/' + secret, function: secret, lineno: 12, colno: 23,
      }] },
    }] },
    message: secret,
    request: { url: base, headers: body },
    user: body,
    breadcrumbs: { values: [body] },
    tags: body,
    extra: body,
    transaction: secret,
    fingerprint: [secret],
  });
  const text = JSON.stringify(payload);
  for (const value of [base, secret, body.email]) assert.ok(!text.includes(value));
  assert.equal(payload.exception.values[0].type, 'TypeError');
  assert.equal(payload.exception.values[0].stacktrace.frames[0].lineno, 12);
  const network = safeEvent({ exception: { values: [{ type: 'Error', value: 'HTTP 503' }] } });
  assert.equal(network.exception.values[0].value, 'HTTP 503');
  assert.ok(!JSON.stringify(safeEvent({ message: secret })).includes(secret));
  assert.equal(safeRoute(''), '/');
  assert.equal(safeRoute('#/' + secret + '/edit?ref=' + secret), '/#/opening/edit');
  assert.equal(safeRoute('#/' + secret + '/download/request'), '/#/opening/download/request');
  assert.equal(safeRoute('#/' + secret + '/' + secret), '/#/opening');
});

test('the app wires the filter before installing diagnostics and keeps assets local', () => {
  const file = (name) => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');
  const entry = file('js/index.js');
  assert.match(entry, /dataCallback: safeEvent/);
  assert.match(entry, /autoBreadcrumbs: false/);
  assert.doesNotMatch(file('index.html'), /cdn\.ravenjs\.com/);
  assert.doesNotMatch(file('js/api/firebaseApi.js'), /data: \{ initialKey|Opening not found: /);
  assert.doesNotMatch(file('js/extras/googleanalytics.js'), /location\.search/);
});
