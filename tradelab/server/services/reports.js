import PDFDocument from 'pdfkit';
import path from 'node:path';

const fonts = path.resolve(import.meta.dirname, '../assets/fonts');
const labels = {
  en: { plan: 'My practice plan', trades: 'My trade report', education: 'Educational simulation with old prices. Not investment advice.',
    entry: 'Entry', stop: 'Stop-loss', target: 'Target', loss: 'Estimated loss', profit: 'Estimated net profit', shares: 'Shares',
    intraday: 'Intraday', stock: 'Delivery', longTerm: 'Long term', cash: 'Virtual cash', note: 'Reason for the trade', learned: 'What I learned',
    charges: 'Estimated charges', empty: 'No trades yet.', source: 'Historical / synthetic replay', assumptions: 'Returns and charges are assumptions, not promises. Actual broker fees can differ.',
    red: 'Not realistic', amber: 'Possible, but risky', green: 'More realistic', open: 'Open', closed: 'Closed',
    user: 'Manual exit', 'stop-loss': 'Stop-loss exit', 'session-end': 'Session ended', margin: 'Virtual margin limit', leverage: 'Virtual margin' },
  hi: { plan: 'मेरी अभ्यास योजना', trades: 'मेरी ट्रेड रिपोर्ट', education: 'पुराने भावों वाला शैक्षणिक अभ्यास। निवेश सलाह नहीं।',
    entry: 'खरीद भाव', stop: 'स्टॉप-लॉस', target: 'लक्ष्य', loss: 'अनुमानित नुकसान', profit: 'अनुमानित शुद्ध लाभ', shares: 'शेयर',
    intraday: 'इंट्राडे', stock: 'डिलीवरी', longTerm: 'लंबी अवधि', cash: 'आभासी धन', note: 'सौदे का कारण', learned: 'मैंने क्या सीखा',
    charges: 'अनुमानित शुल्क', empty: 'अभी कोई सौदा नहीं।', source: 'पुराने / काल्पनिक भाव', assumptions: 'रिटर्न और शुल्क अनुमान हैं, वादे नहीं। असली ब्रोकर शुल्क अलग हो सकते हैं।',
    red: 'व्यावहारिक नहीं', amber: 'संभव, लेकिन जोखिम भरा', green: 'अधिक व्यावहारिक', open: 'खुला', closed: 'बंद',
    user: 'खुद बंद किया', 'stop-loss': 'स्टॉप-लॉस पर बंद', 'session-end': 'सत्र खत्म', margin: 'आभासी मार्जिन सीमा', leverage: 'आभासी मार्जिन' },
  gu: { plan: 'મારી અભ્યાસ યોજના', trades: 'મારો સોદા અહેવાલ', education: 'જૂના ભાવ સાથેનો શૈક્ષણિક અભ્યાસ. રોકાણ સલાહ નથી.',
    entry: 'ખરીદ ભાવ', stop: 'સ્ટોપ-લોસ', target: 'લક્ષ્ય', loss: 'અંદાજિત નુકસાન', profit: 'અંદાજિત ચોખ્ખો લાભ', shares: 'શેર',
    intraday: 'ઇન્ટ્રાડે', stock: 'ડિલિવરી', longTerm: 'લાંબો ગાળો', cash: 'આભાસી નાણાં', note: 'સોદાનું કારણ', learned: 'હું શું શીખ્યો',
    charges: 'અંદાજિત ખર્ચ', empty: 'હજુ કોઈ સોદો નથી.', source: 'જૂના / કાલ્પનિક ભાવ', assumptions: 'વળતર અને ખર્ચ ધારણા છે, વચન નથી. સાચો બ્રોકર ખર્ચ અલગ હોઈ શકે.',
    red: 'વાસ્તવિક નથી', amber: 'શક્ય, પણ જોખમી', green: 'વધુ વાસ્તવિક', open: 'ખુલ્લો', closed: 'બંધ',
    user: 'જાતે બંધ કર્યો', 'stop-loss': 'સ્ટોપ-લોસે બંધ', 'session-end': 'સત્ર પૂરું', margin: 'આભાસી માર્જિન મર્યાદા', leverage: 'આભાસી માર્જિન' },
};
const currency = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
function document(res, name, user) {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="tradelab-${name}.pdf"`);
  const doc = new PDFDocument({ margin: 48, size: 'A4', info: { Title: `TradeLab ${name}`, Author: 'TradeLab' } });
  doc.registerFont('en', path.join(fonts, 'NotoSans-Regular.ttf'));
  doc.registerFont('hi', path.join(fonts, 'NotoSansDevanagari-Regular.ttf'));
  doc.registerFont('gu', path.join(fonts, 'NotoSansGujarati-Regular.ttf'));
  doc.on('error', (error) => res.destroy(error));
  doc.pipe(res);
  const language = user.language || 'en', l = labels[language];
  const text = (value, size = 11) => {
    const string = String(value);
    const runs = string.match(/[\u0a80-\u0aff]+|[\u0900-\u097f]+|[^\u0900-\u097f\u0a80-\u0aff]+/gu) || [''];
    runs.forEach((run, index) => {
      const font = /[\u0a80-\u0aff]/.test(run) ? 'gu' : /[\u0900-\u097f]/.test(run) ? 'hi' : 'en';
      doc.font(font).fontSize(size).fillColor('#14304a').text(run, { continued: index < runs.length - 1, paragraphGap: index === runs.length - 1 ? 7 : 0 });
    });
  };
  text('TradeLab', 25); text(l[name], 19);
  text(`${user.name} | ${new Date().toISOString().slice(0, 10)}`);
  text(l.education, 10); text(`${l.cash}: ${currency(user.virtualCash)}`);
  doc.moveDown();
  return { doc, text, l };
}
export function planPdf(res, user, plan) {
  const { doc, text, l } = document(res, 'plan', user);
  text(`${plan.symbol} | ${plan.asOf} | ${l.source}`);
  text(`${currency(plan.money)} + ${currency(plan.profit)} (${plan.percent.toFixed(1)}%)`);
  for (const [key, name] of [['intraday', l.intraday], ['stock', l.stock]]) {
    const route = plan[key];
    doc.moveDown(); text(name, 15);
    text(`${l.loss}: ${currency(-route.plan.loss)} | ${l.profit}: ${currency(route.plan.win)}`);
    text(`${l.shares}: ${route.plan.qty} | ${l.entry}: ${currency(route.plan.entry)}`);
    text(`${l.stop}: ${currency(route.plan.stopLoss)} | ${l.target}: ${currency(route.plan.target)}`);
    text(`${route.needed.toFixed(2)}% / ${route.normal.toFixed(2)}% | ${l[route.colour]}`);
  }
  doc.moveDown(); text(`${l.longTerm}: ${plan.longTerm.years}`, 15);
  for (const row of plan.longTerm.results) text(`${row.rate}%: ${currency(row.value)}`);
  doc.moveDown(); text(l.assumptions, 10); doc.end();
}
export function tradesPdf(res, user, trades) {
  const { doc, text, l } = document(res, 'trades', user);
  if (!trades.length) text(l.empty);
  for (const trade of trades) {
    if (doc.y > 660) doc.addPage();
    text(`${trade.symbol} | ${trade.product === 'delivery' ? l.stock : l.intraday} | ${l[trade.status]}`, 14);
    text(`${l.shares}: ${trade.qty} | ${l.entry}: ${currency(trade.entry)} | ${l.leverage}: ${trade.leverage}x`);
    text(`${l.stop}: ${trade.stopLoss ? currency(trade.stopLoss) : '—'} | ${l.target}: ${trade.target ? currency(trade.target) : '—'}`);
    if (trade.status === 'closed') {
      text(`${l.profit}: ${currency(trade.netProfit)} | ${l.charges}: ${currency(trade.charges)}`);
      text(`${new Date(trade.closedAt || trade.updatedAt).toISOString()} | ${l[trade.closedBy] || l.target}`);
    }
    if (trade.note) text(`${l.note}: ${trade.note}`);
    if (trade.learned) text(`${l.learned}: ${trade.learned}`);
    doc.moveDown();
  }
  text(l.assumptions, 10); doc.end();
}
