// Run after npm run demo. This checks HTTP / WebSocket behavior, not browser layout.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const requireClient = createRequire(new URL('../tradelab/client/package.json', import.meta.url));
const { io } = requireClient('socket.io-client');
const origin = 'http://localhost:5173';
async function call(route, options = {}) {
  const response = await fetch(origin + route, options);
  const data = await response.json();
  assert.ok(response.ok, `${route}: ${response.status} ${JSON.stringify(data)}`);
  return { response, data };
}
let sockets = [], alertId;
const accounts = [];
try {
  const html = await fetch(origin);
  assert.equal(html.status, 200); assert.match(await html.text(), /TradeLab/);
  for (const mode of ['beginner', 'expert']) {
    const { response, data } = await call('/api/auth/login', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin },
      body: JSON.stringify({ email: `${mode}@tradelab.test`, password: 'demo-pass-123', mode }) });
    accounts.push({ cookie: response.headers.getSetCookie().map((value) => value.split(';')[0]).join('; '), user: data.user });
  }
  const frames = [new Map(), new Map()], alertCounts = [0, 0];
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Shared socket prices not observed')), 15000);
    sockets = accounts.map((account, index) => {
      const socket = io(origin, { transports: ['websocket'], extraHeaders: { Cookie: account.cookie, Origin: origin }, reconnection: false, timeout: 5000 });
      socket.on('connect_error', (error) => { clearTimeout(timeout); reject(error); });
      socket.on('price-alert', () => alertCounts[index]++);
      socket.on('prices', (prices) => {
        const date = Object.values(prices)[0]?.date;
        frames[index].set(date, prices);
        if (frames[1 - index].has(date)) {
          try { assert.deepEqual(prices, frames[1 - index].get(date)); clearTimeout(timeout); resolve(); }
          catch (error) { clearTimeout(timeout); reject(error); }
        }
      });
      return socket;
    });
  });
  const headers = { Cookie: accounts[1].cookie, 'Content-Type': 'application/json', Origin: origin };
  const alert = await call('/api/alerts', { method: 'POST', headers, body: JSON.stringify({ symbol: 'DEMO-IT', price: 1, direction: 'above' }) });
  alertId = alert.data._id;
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Private alert not delivered')), 15000);
    sockets[1].once('price-alert', () => { clearTimeout(timeout); resolve(); });
  });
  assert.equal(alertCounts[0], 0); assert.equal(alertCounts[1], 1);
  const search = await call('/api/funds/search?q=HDFC', { headers: { Cookie: accounts[0].cookie } });
  assert.ok(search.data.length > 0);
  const fund = await call(`/api/funds/${search.data[0].schemeCode}`, { headers: { Cookie: accounts[0].cookie } });
  assert.ok(fund.data.nav > 0); assert.ok(fund.data.asOf);
  console.log(JSON.stringify({ page: html.status, proxyLogins: accounts.map((account) => account.user.mode),
    sharedSocketPrices: true, privateAlertCounts: alertCounts,
    liveFundLookup: { source: fund.data.source, navDate: fund.data.asOf }, symbols: Object.keys([...frames[0].values()][0]).length }));
} catch (error) { console.error(error.message); process.exitCode = 1; }
finally {
  if (alertId) await call(`/api/alerts/${alertId}`, { method: 'DELETE', headers: { Cookie: accounts[1].cookie, Origin: origin } }).catch(() => {});
  sockets.forEach((socket) => socket.disconnect());
}
