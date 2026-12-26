import Trade from '../models/Trade.js';
import User from '../models/User.js';
import { charges } from './charges.js';

const money = (n) => Math.round(n * 100) / 100;

export async function closeTrade(id, exit, closedBy) {
  // Only one caller can change "open" to "closed", so cash is never returned twice
  const trade = await Trade.findOneAndUpdate(
    { _id: id, status: 'open' }, { status: 'closed', exit, closedBy }, { returnDocument: 'after' });
  if (!trade) return null;
  trade.charges = money(charges(trade.product, trade.entry, exit, trade.qty));
  trade.netProfit = money((exit - trade.entry) * trade.qty - trade.charges);
  await trade.save();
  await User.updateOne({ _id: trade.user }, {
    $inc: {
      virtualCash: money(trade.blocked + trade.netProfit),
      practiceTrades: trade.stopLoss ? 1 : 0,
    },
  });
  return trade;
}
