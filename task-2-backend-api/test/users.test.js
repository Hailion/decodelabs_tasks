const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const createApp = require('../src/app');
const store = require('../src/store');

let server, base;

before(async () => {
  const app = createApp({ logging: false, rateLimit: { max: 1000 } });
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
beforeEach(() => store.reset());

const json = (method, path, body, headers = {}) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
  });

test('GET /api/health returns 200', async () => {
  const res = await fetch(base + '/api/health');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});

test('GET /api/users returns list with meta', async () => {
  const res = await fetch(base + '/api/users');
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.data.length, 2);
  assert.equal(body.meta.total, 2);
});

test('GET /api/users supports search and rejects bad pagination', async () => {
  const ok = await (await fetch(base + '/api/users?search=ada')).json();
  assert.equal(ok.data.length, 1);
  const bad = await fetch(base + '/api/users?limit=0');
  assert.equal(bad.status, 400);
});

test('GET /api/users/:id returns 200, 404 and 400', async () => {
  assert.equal((await fetch(base + '/api/users/1')).status, 200);
  assert.equal((await fetch(base + '/api/users/999')).status, 404);
  assert.equal((await fetch(base + '/api/users/abc')).status, 400);
});

test('POST /api/users creates a user with 201 + Location', async () => {
  const res = await json('POST', '/api/users', { name: 'Grace Hopper', email: 'Grace@Example.com', age: 45, admin: true });
  const body = await res.json();
  assert.equal(res.status, 201);
  assert.equal(res.headers.get('location'), `/api/users/${body.data.id}`);
  assert.equal(body.data.email, 'grace@example.com');
  assert.equal(body.data.admin, undefined); // unknown field dropped
});

test('POST /api/users validates input (400 with field details)', async () => {
  const res = await json('POST', '/api/users', { name: 'A', email: 'nope', age: -3 });
  const body = await res.json();
  assert.equal(res.status, 400);
  assert.equal(body.error.code, 'VALIDATION_FAILED');
  assert.equal(body.error.details.length, 3);
});

test('POST /api/users rejects duplicate email with 409', async () => {
  const res = await json('POST', '/api/users', { name: 'Ada Two', email: 'ada@example.com' });
  assert.equal(res.status, 409);
});

test('POST /api/users rejects malformed JSON and wrong content type', async () => {
  const bad = await json('POST', '/api/users', '{"name": ');
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error.code, 'INVALID_JSON');

  const wrong = await fetch(base + '/api/users', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'hi' });
  assert.equal(wrong.status, 415);
});

test('PUT /api/users/:id replaces, DELETE removes (204 then 404)', async () => {
  const put = await json('PUT', '/api/users/1', { name: 'Ada L.', email: 'ada@example.com' });
  assert.equal(put.status, 200);
  assert.equal((await put.json()).data.name, 'Ada L.');

  assert.equal((await fetch(base + '/api/users/1', { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(base + '/api/users/1')).status, 404);
});

test('Unknown route returns JSON 404', async () => {
  const res = await fetch(base + '/api/nope');
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.code, 'ROUTE_NOT_FOUND');
});

test('Rate limiter returns 429 with Retry-After', async () => {
  const app = createApp({ logging: false, rateLimit: { max: 2, windowMs: 60000 } });
  const s = await new Promise((r) => { const x = app.listen(0, () => r(x)); });
  const url = `http://127.0.0.1:${s.address().port}/api/health`;
  await fetch(url); await fetch(url);
  const res = await fetch(url);
  assert.equal(res.status, 429);
  assert.ok(res.headers.get('retry-after'));
  s.close();
});
