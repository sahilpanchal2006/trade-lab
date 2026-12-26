import mongoose from 'mongoose';
import Trade from '../models/Trade.js';
import User from '../models/User.js';
import { charges, netProfit } from './charges.js';
import { localTradingDay, coolingOff, round } from './planning.js';
import { fail } from './errors.js';

export function tradeWarnings(user, order, now = Date.now()) {
  const warnings = [];
  if (!order.stopLoss) warnings.push('This trade has no stop-loss');
  const seconds = coolingOff(user.recentLossAt, now);
  if (seconds) warnings.push(`You recently closed a losing trade. Pause for ${seconds} seconds and review your reason before trading again.`);
  return warnings;
}

export function validateOrder(user, order) {
  const { entry, qty, leverage, product, stopLoss, target } = order;
  if (!Number.isFinite(entry) || entry <= 0) throw fail(404, 'Unknown stock');
  if (user.mode === 'beginner' && !stopLoss) throw fail(400, 'Beginner Mode needs a stop-loss');
  if (user.mode === 'beginner' && leverage !== 1) throw fail(403, 'Margin is off in Beginner Mode');
  if (product === 'delivery' && leverage !== 1) throw fail(400, 'Margin is only for intraday');
  if (stopLoss && stopLoss >= entry) throw fail(400, 'Stop-loss must be below the entry price');
  if (target && target <= entry) throw fail(400, 'Target must be above the entry price');
  if (user.mode === 'beginner' && stopLoss) {
    const riskPct = { low: 1, medium: 1.5, high: 2 }[user.riskLevel] || 1;
    const maxLoss = user.virtualCash * riskPct / 100;
    if (-netProfit(product, entry, stopLoss, qty) > maxLoss) {
      throw fail(400, `This order exceeds your ${riskPct}% practice risk limit. Reduce the shares or use the risk calculator.`);
    }
  }
}

export async function openTrade(userId, order) {
  let trade, warnings;
  await mongoose.connection.transaction(async (session) => {
    const user = await User.findById(userId).session(session);
    if (!user) throw fail(401, 'Please log in');
    validateOrder(user, order);
    const today = localTradingDay();
    if (user.tradeDay !== today) { user.tradeDay = today; user.dailyTradeCount = 0; }
    if (user.mode === 'beginner' && user.dailyTradeCount >= 5) throw fail(429, 'You have reached the 5-trade daily practice limit. Come back tomorrow.');
    const blocked = round(order.entry * order.qty / order.leverage);
    if (user.virtualCash < blocked) throw fail(400, 'Not enough virtual cash');
    warnings = tradeWarnings(user, order);
    user.virtualCash = round(user.virtualCash - blocked);
    user.dailyTradeCount += 1;
    await user.save({ session });
    [trade] = await Trade.create([{ ...order, user: user._id, blocked, mode: user.mode }], { session });
  });
  return { trade, warnings, warning: warnings.join(' ') || null };
}

export async function closeTrade(id, exit, closedBy, owner) {
  if (!Number.isFinite(exit) || exit <= 0) throw fail(400, 'The replay price is unavailable');
  let closed = null;
  await mongoose.connection.transaction(async (session) => {
    closed = null;
    const trade = await Trade.findOne({ _id: id, status: 'open', ...(owner ? { user: owner } : {}) }).session(session);
    if (!trade) return;
    trade.charges = round(charges(trade.product, trade.entry, exit, trade.qty));
    trade.netProfit = Math.max(-trade.blocked, round((exit - trade.entry) * trade.qty - trade.charges));
    trade.exit = exit; trade.closedBy = closedBy; trade.closedAt = new Date(); trade.status = 'closed';
    await trade.save({ session });
    await User.updateOne({ _id: trade.user }, {
      $inc: { virtualCash: round(trade.blocked + trade.netProfit), practiceTrades: trade.stopLoss ? 1 : 0 },
      ...(trade.netProfit < 0 ? { $set: { recentLossAt: trade.closedAt } } : {}),
    }, { session });
    closed = trade;
  });
  return closed;
}
