// End-to-end API test (all roles). Run against a local SQLite demo server: SQLITE_FILE=/tmp/x.sqlite node server/seed.js && node test-e2e.js
const B = process.env.BASE || 'http://localhost:3001/api';
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
async function call(path, { method = 'GET', body, token } = {}) {
  const r = await fetch(B + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {}
  return { s: r.status, j };
}
const login = async (e, p) => (await call('/auth/login', { method: 'POST', body: { email: e, password: p } })).j;
(async () => {
  const admin = await login('admin@rems.app', 'Admin@123'); const agent = await login('mona@rems.app', 'Agent@123'); const client = await login('ahmed@example.com', 'Client@123');
  ok(admin?.token && agent?.token && client?.token, 'three roles log in');
  ok((await call('/auth/login', { method: 'POST', body: { email: 'x@y.z', password: 'bad' } })).s === 401, 'bad login 401');
  // RBAC
  ok((await call('/users', { token: client.token })).s === 403, 'client cannot list users');
  ok((await call('/admin/stats', { token: agent.token })).s === 403, 'agent cannot read admin stats');
  ok((await call('/agent/stats', { token: client.token })).s === 403, 'client cannot read agent stats');
  ok((await call('/favorites', { token: agent.token })).s === 403, 'agent cannot use favorites');
  ok((await call('/audit-logs')).s === 401, 'logs need login');
  // public search
  let r = await call('/properties?pageSize=5&sort=price_asc&minBeds=2');
  ok(r.s === 200 && r.j.items.length > 0 && r.j.items[0].price <= r.j.items[r.j.items.length - 1].price, 'search with sort + minBeds');
  r = await call('/properties/1'); ok(r.j.agent_phone && r.j.images.length >= 1, 'details include agent contact + images');
  // favorites
  ok((await call('/favorites/3', { method: 'PUT', token: client.token })).s === 200, 'add favorite');
  ok((await call('/favorites', { token: client.token })).j.ids.includes(3), 'favorite listed');
  ok((await call('/favorites/3', { method: 'DELETE', token: client.token })).s === 204, 'remove favorite');
  // agent create/edit/delete
  r = await call('/properties', { method: 'POST', token: agent.token, body: { title: 'E2E Test Flat', location: 'Tanta - Test', type: 'apartment', price: 999000, bedrooms: 2, bathrooms: 1, area_m2: 90 } });
  ok(r.s === 201, 'agent creates property'); const pid = r.j.id;
  ok((await call('/properties', { method: 'POST', token: agent.token, body: { title: 'x', location: '', type: 'bad', price: -1 } })).s === 400, 'validation rejects bad property');
  r = await call(`/properties/${pid}`, { method: 'PUT', token: agent.token, body: { bedrooms: 3, title: 'E2E Test Flat 2' } }); ok(r.s === 200 && r.j.bedrooms === 3, 'agent edits property');
  ok((await call(`/properties/${pid}`, { method: 'PUT', token: (await login('khaled@rems.app', 'Agent@123')).token, body: { title: 'hack' } })).s === 403, 'other agent cannot edit');
  // purchase cycle
  r = await call('/purchase-requests', { method: 'POST', token: client.token, body: { propertyId: pid, note: 'e2e' } }); ok(r.s === 201, 'client sends request'); const rid = r.j.id;
  ok((await call('/purchase-requests', { method: 'POST', token: client.token, body: { propertyId: pid } })).s === 409, 'duplicate request blocked');
  ok((await call(`/properties/${pid}`, { method: 'DELETE', token: agent.token })).s === 409, 'cannot delete property with requests');
  ok((await call(`/purchase-requests/${rid}`, { method: 'PATCH', token: client.token, body: { state: 'accepted' } })).s === 403, 'client cannot accept');
  r = await call(`/purchase-requests/${rid}`, { method: 'PATCH', token: agent.token, body: { state: 'accepted' } }); ok(r.s === 200 && r.j.transactionId, 'agent accepts -> transaction'); const tid = r.j.transactionId;
  r = await call('/purchase-requests', { token: agent.token }); const row = r.j.find((x) => x.id === rid); ok(row.transaction_status === 'pending', 'agent sees transaction status');
  r = await call(`/transactions/${tid}/decision`, { method: 'PATCH', token: admin.token, body: { decision: 'approved', decision_note: 'ok' } }); ok(r.s === 200, 'admin approves');
  r = await call('/installments', { token: client.token }); ok(r.j.some((i) => i.transaction_id === tid), 'installments created for client');
  const inst = r.j.find((i) => i.transaction_id === tid);
  r = await call('/payments', { method: 'POST', token: admin.token, body: { installmentId: inst.id, amount: inst.amount } }); ok(r.s === 201, 'admin records payment');
  // dashboards
  r = await call('/agent/stats', { token: agent.token }); ok(r.s === 200 && r.j.monthly.length === 6, 'agent stats');
  r = await call('/admin/stats', { token: admin.token }); ok(r.s === 200 && r.j.users.total >= 6 && r.j.monthly.length === 6, 'admin stats');
  r = await call('/users?role=client&pageSize=2', { token: admin.token }); ok(r.s === 200 && r.j.items.length === 2 && r.j.total >= 3, 'admin lists users (paged)');
  r = await call('/audit-logs?pageSize=5', { token: admin.token }); ok(r.s === 200 && r.j.items.length === 5, 'activity log');
  // user management: disable -> blocked immediately
  const sara = (await login('sara@example.com', 'Client@123'));
  ok((await call(`/users/${sara.user.id}`, { method: 'PATCH', token: admin.token, body: { is_active: false } })).s === 200, 'admin disables user');
  ok((await call('/purchase-requests', { token: sara.token })).s === 403, 'disabled token rejected at once');
  ok((await call('/auth/login', { method: 'POST', body: { email: 'sara@example.com', password: 'Client@123' } })).s === 403, 'disabled user cannot log in');
  await call(`/users/${sara.user.id}`, { method: 'PATCH', token: admin.token, body: { is_active: true } });
  ok((await call(`/users/${admin.user.id}`, { method: 'PATCH', token: admin.token, body: { is_active: false } })).s === 400, 'admin cannot disable self');
  // profile
  r = await call('/auth/me', { method: 'PATCH', token: client.token, body: { phone: '01503809695', address: 'Tanta' } }); ok(r.s === 200, 'profile update');
  ok((await call('/auth/me', { method: 'PATCH', token: client.token, body: { phone: 'abc' } })).s === 400, 'profile validation');
  ok((await call('/auth/password', { method: 'POST', token: client.token, body: { current_password: 'wrong', new_password: 'Newpass@123' } })).s === 400, 'wrong current password rejected');
  // delete a fresh property
  r = await call('/properties', { method: 'POST', token: agent.token, body: { title: 'Delete Me', location: 'X', type: 'studio', price: 1000 } });
  ok((await call(`/properties/${r.j.id}`, { method: 'DELETE', token: agent.token })).s === 204, 'agent deletes unrequested property');
  // register validation
  ok((await call('/auth/register', { method: 'POST', body: { full_name: 'T', email: 'bad', phone: '1', password: 'x' } })).s === 400, 'register validation');
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
