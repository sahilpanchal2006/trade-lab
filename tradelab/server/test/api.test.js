import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import User from '../models/User.js';
import Trade from '../models/Trade.js';
import Candle from '../models/Candle.js';
import { Goal, Holding, Alert, Lesson, QuizResult } from '../models/Workspace.js';
import { seedData, demoCandles } from '../services/seedData.js';
import { loadMarket, price, history, tickReplay, checkAlerts } from '../services/replay.js';

test('MERN API integration: account isolation, all features and trading races', { timeout: 300000 }, async (t) => {
  process.env.JWT_SECRET = 'test-only-secret-not-a-production-credential-12345';
  delete process.env.OPENAI_API_KEY; delete process.env.OPENAI_MODEL; delete process.env.NEWS_API_KEY;
  const database = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(database.getUri('tradelab-test'));
  try {
    await Promise.all([User.init(), Trade.init(), Goal.init(), Holding.init(), Alert.init(), Lesson.init(), QuizResult.init()]);
    await seedData({ includeAdmin: true }); loadMarket(demoCandles());
    const app = createApp(), beginner = request.agent(app), expert = request.agent(app), admin = request.agent(app);
    let beginnerId, tradeId, goalId, holdingId, lessonId;
    await t.test('development proxy origins work and cross-site writes are refused', async () => {
      assert.equal((await request(app).post('/api/auth/login').set('Origin', 'https://untrusted.example').send({})).status, 403);
      const response = await request(app).post('/api/auth/login').set('Origin', 'http://localhost:5173').send({ email: 'beginner@tradelab.test', password: 'demo-pass-123' });
      assert.equal(response.status, 200);
    });
    await t.test('both demo users log in with independent cookies', async () => {
      const [b, e, a] = await Promise.all([
        beginner.post('/api/auth/login').send({ email: 'beginner@tradelab.test', password: 'demo-pass-123', mode: 'beginner' }),
        expert.post('/api/auth/login').send({ email: 'expert@tradelab.test', password: 'demo-pass-123', mode: 'expert' }),
        admin.post('/api/auth/login').send({ email: 'admin@tradelab.test', password: 'demo-pass-123', mode: 'expert' }),
      ]);
      assert.equal(b.status, 200); assert.equal(e.status, 200); assert.equal(a.status, 200);
      beginnerId = b.body.user.id;
      assert.equal(b.body.user.virtualCash, 10000); assert.equal(e.body.user.virtualCash, 100000);
      assert.equal(a.body.user.role, 'admin'); assert.equal(b.body.user.password, undefined);
      assert.match(b.headers['set-cookie'][0], /HttpOnly/);
      assert.equal((await request(app).get('/api/trades')).status, 401);
      assert.equal((await request(app).post('/api/auth/login').send({ email: 'beginner@tradelab.test', password: 'wrong' })).status, 401);
    });
    await t.test('expert routes and admin routes enforce roles', async () => {
      assert.equal((await beginner.get('/api/expert/forecast/DEMO-IT')).status, 403);
      assert.equal((await expert.get('/api/admin/users')).status, 403);
      const result = await admin.get('/api/admin/users'); assert.equal(result.status, 200); assert.equal(result.body.total, 3);
      assert.equal(result.body.users[0].password, undefined);
      assert.equal((await expert.patch('/api/auth/preferences').send({ role: 'admin' })).status, 400);
    });
    await t.test('risk quiz, language and watchlist persist across session refresh', async () => {
      assert.equal((await beginner.post('/api/auth/risk-quiz').send({ answers: [1, 1] })).status, 400);
      const risk = await beginner.post('/api/auth/risk-quiz').send({ answers: [2, 2, 2, 2, 2] }); assert.equal(risk.body.user.riskLevel, 'medium');
      await beginner.patch('/api/auth/preferences').send({ language: 'hi', watchlist: ['DEMO-BANK'] }).expect(200);
      const current = await beginner.get('/api/auth/me'); assert.equal(current.body.user.language, 'hi'); assert.deepEqual(current.body.user.watchlist, ['DEMO-BANK']);
    });
    await t.test('goal calculation and ownership are enforced', async () => {
      const goal = await beginner.post('/api/goals').send({ title: 'Education', amount: 201458, years: 10, returnRate: 30 });
      assert.equal(goal.status, 201); goalId = goal.body._id;
      assert.equal(goal.body.returnRate, 10); assert.ok(Math.abs(goal.body.monthlySip - 1000) < 0.02);
      assert.equal((await expert.get('/api/goals')).body.length, 0);
      assert.equal((await expert.delete(`/api/goals/${goalId}`)).status, 404);
      assert.equal((await beginner.post('/api/goals').send({ title: 'Bad', amount: -1, years: 0 })).status, 400);
    });
    await t.test('portfolio valuations and holdings are scoped to their owner', async () => {
      const holding = await beginner.post('/api/holdings').send({ type: 'stock', code: 'DEMO-IT', sector: 'technology', qty: 4, buyPrice: 400 });
      assert.equal(holding.status, 201); holdingId = holding.body._id;
      const result = await beginner.get('/api/holdings'); assert.equal(result.body.holdings.length, 1); assert.equal(result.body.cost, 1600);
      assert.equal(result.body.diversificationScore, undefined);
      const other = await expert.get('/api/holdings'); assert.equal(other.body.holdings.length, 0); assert.equal(other.body.diversificationScore, 0);
      assert.equal((await expert.delete(`/api/holdings/${holdingId}`)).status, 404);
    });
    await t.test('calculator returns individual charges and a loss-first budget', async () => {
      const result = await beginner.post('/api/calculator').send({ product: 'delivery', entry: 500, stopLoss: 475, target: 550, qty: 6, money: 10000, maxLoss: 200 });
      assert.equal(result.status, 200); assert.equal(result.body.maxLoss, 150); assert.ok(result.body.loss > 150); assert.ok(result.body.safeQty < 6);
      assert.ok(result.body.charges.gst > 0); assert.ok(result.body.charges.total > 0);
    });
    await t.test('plan uses actual replay price and historical candle range', async () => {
      const result = await beginner.post('/api/plan').send({ symbol: 'DEMO-BANK', money: 10000, profit: 1000 });
      assert.equal(result.status, 200); assert.equal(result.body.price, price('DEMO-BANK')); assert.equal(result.body.symbol, 'DEMO-BANK'); assert.ok(result.body.dailyMove > 0);
      assert.equal((await beginner.get('/api/reports/plan.pdf?money=10000&profit=1000&symbol=DEMO-BANK&asOf=2099-01-01')).status, 404);
    });
    await t.test('expert tools return measured data for stocks and both demo indices', async () => {
      for (const endpoint of ['/expert/dashboard/DEMO-IT', '/expert/forecast/DEMO-NIFTY50', '/expert/forecast/DEMO-SENSEX', '/expert/optimize']) {
        const result = await expert.get(`/api${endpoint}`); assert.equal(result.status, 200); assert.ok(result.body);
      }
    });
    await t.test('lessons hide answers and score quizzes on the server', async () => {
      const lessons = await beginner.get('/api/lessons?language=hi'); assert.equal(lessons.body.length, 7); lessonId = lessons.body[0]._id;
      assert.equal(lessons.body[0].quiz[0].answer, undefined); assert.equal(lessons.body[0].quiz[0].explanation, undefined);
      const row = await Lesson.findById(lessonId);
      const answers = row.quiz.map((item) => item.answer);
      const score = await beginner.post(`/api/lessons/${lessonId}/quiz`).send({ answers }); assert.equal(score.body.score, 3);
      const updated = await beginner.get('/api/lessons?language=hi'); assert.equal(updated.body[0].result.score, 3);
      assert.equal((await expert.get('/api/lessons?language=hi')).body[0].result, null);
    });
    await t.test('admin can author a validated three-question lesson', async () => {
      const input = { slug: 'custom-lesson', language: 'en', title: 'A new lesson', text: 'A useful educational lesson with a small quiz.', quiz: Array.from({ length: 3 }, () => ({ question: 'Is this a simulation?', options: ['Yes', 'No'], answer: 0, explanation: 'Only virtual cash is used.' })) };
      assert.equal((await expert.post('/api/admin/lessons').send(input)).status, 403);
      assert.equal((await admin.post('/api/admin/lessons').send(input)).status, 201);
      assert.equal((await admin.post('/api/admin/lessons').send({ ...input, slug: 'bad', quiz: [{ ...input.quiz[0], answer: 3 }] })).status, 400);
    });
    await t.test('historical CSV import validates alignment and admin access', async () => {
      const header = 'symbol,date,open,high,low,close,volume';
      const rows = ['NIFTY50', 'SENSEX'].flatMap((symbol) => Array.from({ length: 300 }, (_, index) =>
        `${symbol},${new Date(Date.UTC(2020, 0, index + 1)).toISOString().slice(0, 10)},100,110,90,105,100`));
      const csv = [header, ...rows].join('\n');
      assert.equal((await expert.post('/api/admin/prices/import').send({ csv })).status, 403);
      assert.equal((await admin.post('/api/admin/prices/import').send({ csv: header + '\nNIFTY50,2020-01-01,100,110,90,105,100' })).status, 400);
      const result = await admin.post('/api/admin/prices/import').send({ csv });
      assert.equal(result.status, 200); assert.equal(result.body.imported, 600);
      assert.equal(await Candle.countDocuments({ symbol: 'NIFTY50' }), 300);
      await Candle.deleteMany({ symbol: { $in: ['NIFTY50', 'SENSEX'] } });
    });
    await t.test('concurrent orders cannot spend the same wallet balance', async () => {
      const account = request.agent(app);
      await account.post('/api/auth/register').send({ name: 'Wallet race test', email: 'wallet@tradelab.test', password: 'test-pass-123', mode: 'expert' }).expect(201);
      const balance = Math.round(price('DEMO-IT') * 1.2 * 100) / 100;
      await User.updateOne({ email: 'wallet@tradelab.test' }, { virtualCash: balance });
      const attempts = await Promise.all(Array.from({ length: 3 }, () => account.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1 })));
      assert.equal(attempts.filter((item) => item.status === 201).length, 1);
      assert.equal(attempts.filter((item) => item.status === 400).length, 2);
      const current = (await account.get('/api/auth/me')).body.user;
      assert.ok(current.virtualCash >= 0); assert.ok(Math.abs(current.virtualCash - balance + price('DEMO-IT')) < .01);
    });
    await t.test('beginner stop-loss and margin requirements reject invalid trades', async () => {
      const entry = price('DEMO-IT');
      assert.equal((await beginner.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1 })).status, 400);
      assert.equal((await beginner.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1, leverage: 2, stopLoss: entry * .99 })).status, 403);
      const result = await beginner.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1, product: 'delivery', stopLoss: entry * .99, target: entry * 1.1, note: 'A reason for my practice trade' });
      assert.equal(result.status, 201); tradeId = result.body.trade._id;
    });
    await t.test('closing one trade three times credits cash once and protects ownership', async () => {
      assert.equal((await expert.post(`/api/trades/${tradeId}/close`)).status, 404);
      const before = (await beginner.get('/api/auth/me')).body.user;
      const attempts = await Promise.all(Array.from({ length: 3 }, () => beginner.post(`/api/trades/${tradeId}/close`)));
      assert.equal(attempts.filter((result) => result.status === 200).length, 1);
      const trade = await Trade.findById(tradeId), after = (await beginner.get('/api/auth/me')).body.user;
      assert.ok(Math.abs(after.virtualCash - before.virtualCash - trade.blocked - trade.netProfit) < 0.01);
      assert.equal(after.practiceTrades, 1);
    });
    await t.test('diary saves reflection only for the owner of a closed trade', async () => {
      assert.equal((await expert.patch(`/api/trades/${tradeId}/diary`).send({ learned: 'not mine' })).status, 404);
      assert.equal((await beginner.patch(`/api/trades/${tradeId}/diary`).send({ learned: 'I should consider fees first.' })).status, 200);
      assert.equal((await beginner.get('/api/trades')).body[0].learned, 'I should consider fees first.');
    });
    await t.test('loss cooldown warns and expert may trade without a stop', async () => {
      const result = await expert.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1, leverage: 5 });
      assert.equal(result.status, 201); assert.match(result.body.warning, /no stop-loss/);
      const beginnerTrade = await beginner.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1, product: 'delivery', stopLoss: price('DEMO-IT') * .99 });
      assert.equal(beginnerTrade.status, 201); assert.match(beginnerTrade.body.warning, /recently/);
    });
    await t.test('concurrent orders cannot exceed the five-trade beginner daily limit', async () => {
      const user = await User.findById(beginnerId); user.dailyTradeCount = 4; await user.save();
      const orders = await Promise.all(Array.from({ length: 3 }, () => beginner.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1, product: 'delivery', stopLoss: price('DEMO-IT') * .99 })));
      assert.equal(orders.filter((item) => item.status === 201).length, 1);
      assert.equal(orders.filter((item) => item.status === 429).length, 2);
      assert.equal((await User.findById(beginnerId)).dailyTradeCount, 5);
    });
    await t.test('beginner daily limit resets on the next Indian calendar date', async () => {
      await User.updateOne({ _id: beginnerId }, { tradeDay: '2000-01-01', dailyTradeCount: 5 });
      const result = await beginner.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1, product: 'delivery', stopLoss: price('DEMO-IT') * .99 });
      assert.equal(result.status, 201); assert.equal((await User.findById(beginnerId)).dailyTradeCount, 1);
    });
    await t.test('price alerts trigger once and send only to the owner room', async () => {
      assert.equal((await beginner.post('/api/alerts').send({ symbol: 'DEMO-IT', price: 1, direction: 'above' })).status, 403);
      const alert = await expert.post('/api/alerts').send({ symbol: 'DEMO-IT', price: 1, direction: 'above' }); assert.equal(alert.status, 201);
      assert.equal((await beginner.delete(`/api/alerts/${alert.body._id}`)).status, 404);
      const events = [], io = { to: (room) => ({ emit: (event, value) => events.push({ room, event, value }) }) };
      await checkAlerts(io); await checkAlerts(io); assert.equal(events.length, 1);
      assert.equal(events[0].event, 'price-alert'); assert.match(events[0].room, /^user:/);
      assert.equal((await expert.get('/api/alerts')).body[0].done, true);
    });
    await t.test('replay closes intraday sessions and fills touched stop-losses', async () => {
      const oldPrice = price('DEMO-IT');
      const open = await expert.post('/api/trades').send({ symbol: 'DEMO-IT', qty: 1, product: 'intraday' }); assert.equal(open.status, 201);
      const io = { emit() {}, to: () => ({ emit() {} }) }; await tickReplay(io);
      const closed = await Trade.findById(open.body.trade._id); assert.equal(closed.status, 'closed'); assert.equal(closed.closedBy, 'session-end'); assert.equal(closed.exit, oldPrice);
      loadMarket(Array.from({ length: 300 }, (_, index) => ({ symbol: 'DEMO-IT',
        date: new Date(Date.UTC(2020, 0, index + 1)).toISOString().slice(0, 10), open: 100, high: 105, low: 95, close: 100, volume: 100 })));
      const trade = await expert.post('/api/trades').send({ symbol: 'DEMO-IT', product: 'delivery', qty: 1, stopLoss: 99, target: 104 });
      assert.equal(trade.status, 201);
      await tickReplay(io); const stopped = await Trade.findById(trade.body.trade._id);
      assert.equal(stopped.closedBy, 'stop-loss'); assert.equal(stopped.exit, 99);
      loadMarket(demoCandles());
    });
    await t.test('both PDF reports download with Unicode fonts in all three languages', async () => {
      const output = path.resolve(import.meta.dirname, '../../../tmp/pdfs'); await fs.mkdir(output, { recursive: true });
      const parser = (response, callback) => { const data = []; response.on('data', (chunk) => data.push(chunk)); response.on('end', () => callback(null, Buffer.concat(data))); };
      for (const language of ['en', 'hi', 'gu']) {
        await beginner.patch('/api/auth/preferences').send({ language }).expect(200);
        for (const kind of ['plan', 'trades']) {
          const url = kind === 'plan' ? '/api/reports/plan.pdf?money=10000&profit=1000&symbol=DEMO-IT' : '/api/reports/trades.pdf';
          const response = await beginner.get(url).buffer(true).parse(parser); assert.equal(response.status, 200); assert.equal(response.body.subarray(0, 4).toString(), '%PDF');
          assert.ok(response.body.length > 5000); await fs.writeFile(path.join(output, `${kind}-${language}.pdf`), response.body);
        }
      }
    });
    await t.test('external services report missing configuration without invented results', async () => {
      assert.equal((await expert.get('/api/integrations')).body.ai, false);
      assert.equal((await expert.post('/api/assistant').send({ question: 'Explain my numbers' })).status, 503);
      assert.equal((await expert.get('/api/news')).status, 503);
    });
    await t.test('mutual fund and AI adapters parse documented provider responses', async () => {
      const original = globalThis.fetch; let sent;
      globalThis.fetch = async (url, options) => {
        if (String(url).includes('mfapi.in/mf/search')) return { ok: true, json: async () => [{ schemeCode: 125497, schemeName: 'Test fund' }] };
        if (String(url).includes('mfapi.in/mf/')) return { ok: true, json: async () => ({ meta: { scheme_name: 'Test fund', scheme_category: 'Index' }, data: [{ date: '01-01-2024', nav: '133.1' }, { date: '01-01-2021', nav: '100' }] }) };
        if (String(url).includes('newsapi.org')) return { ok: true, json: async () => ({ articles: [{ title: 'Market report', url: 'https://example.com/report', source: { name: 'Example' }, publishedAt: '2024-01-01T00:00:00Z' }] }) };
        sent = JSON.parse(options.body);
        return { ok: true, json: async () => ({ output: [{ type: 'message', content: [{ type: 'output_text', text: sent.instructions.startsWith('Classify') ? '{"sentiments":["neutral"]}' : 'An explanation of the supplied numbers.' }] }] }) };
      };
      try {
        assert.equal((await beginner.get('/api/funds/search?q=Test')).body[0].schemeCode, 125497);
        const fund = await beginner.get('/api/funds/125497'); assert.equal(fund.body.nav, 133.1); assert.ok(Math.abs(fund.body.returns.threeYear - 10) < .02);
        process.env.OPENAI_API_KEY = 'test-key-not-a-real-credential'; process.env.OPENAI_MODEL = 'test-model'; process.env.NEWS_API_KEY = 'test-news-not-a-real-credential';
        const response = await beginner.post('/api/assistant').send({ question: 'Explain my risk' }); assert.equal(response.status, 200); assert.match(response.body.answer, /supplied/);
        assert.equal(sent.store, false); assert.ok(!sent.input.includes('demo-pass-123')); assert.ok(!sent.input.includes('beginner@tradelab.test'));
        const news = await expert.get('/api/news'); assert.equal(news.status, 200); assert.equal(news.body.articles[0].sentiment, 'neutral');
      } finally { globalThis.fetch = original; delete process.env.OPENAI_API_KEY; delete process.env.OPENAI_MODEL; delete process.env.NEWS_API_KEY; }
    });
    await t.test('mode changes keep the wallet and logout does not affect another session', async () => {
      const before = (await beginner.get('/api/auth/me')).body.user;
      const changed = await beginner.patch('/api/auth/mode').send({ mode: 'expert' }); assert.equal(changed.body.user.virtualCash, before.virtualCash);
      assert.equal((await beginner.get('/api/auth/me')).body.user.mode, 'expert');
      await beginner.post('/api/auth/logout').expect(200); assert.equal((await beginner.get('/api/trades')).status, 401);
      assert.equal((await expert.get('/api/auth/me')).status, 200);
    });
  } finally { await mongoose.disconnect(); await database.stop(); }
});
