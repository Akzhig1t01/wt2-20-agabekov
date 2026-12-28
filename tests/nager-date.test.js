const test = require('node:test');
const assert = require('node:assert/strict');
const { holidays } = require('../services/nager-date.client');

test('maps holiday fields and caches successful responses', async (t) => {
  let calls = 0;
  t.mock.method(global, 'fetch', async () => {
    calls++;
    return { ok: true, status: 200, json: async () => [{ date: '2098-01-01', name: 'New Year', localName: 'New Year', extra: 42 }] };
  });
  const first = await holidays('2098');
  assert.equal(first[0].dayOfWeek, 'Wednesday');
  assert.equal(first[0].extra, undefined);
  assert.deepEqual(await holidays('2098'), first);
  assert.equal(calls, 1);
});

test('maps upstream errors and validates before fetching', async (t) => {
  t.mock.method(global, 'fetch', async () => { throw Object.assign(new Error('timeout'), { name: 'TimeoutError' }); });
  await assert.rejects(holidays('bad'), { statusCode: 400 });
  await assert.rejects(holidays('2097'), { statusCode: 504 });
  global.fetch.mock.mockImplementation(async () => ({ ok: false, status: 503 }));
  await assert.rejects(holidays('2097'), { statusCode: 502 });
  global.fetch.mock.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({}) }));
  await assert.rejects(holidays('2097'), { statusCode: 502 });
  global.fetch.mock.mockImplementation(async () => ({ ok: false, status: 404 }));
  await assert.rejects(holidays('2097'), { statusCode: 404 });
});
