import { useEffect, useMemo, useState } from 'react';
import { api, rupees } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLive } from '../hooks/useLive.js';
import PriceChart from '../components/PriceChart.jsx';
import TradeForm from '../components/TradeForm.jsx';
import TradeList from '../components/TradeList.jsx';

const LOOK = {
  red: ['bg-loss', 'Not realistic'], amber: ['bg-warn', 'Possible, but risky'], green: ['bg-gain', 'Most realistic'],
};

function Route({ title, time, data, children }) {
  const [bg, label] = LOOK[data.colour];
  return (
    <article className="rounded-lg bg-white p-4">
      <h3 className="text-lg font-bold">{title} <span className="text-sm font-normal text-slate-600">{time}</span></h3>
      <p className={`my-2 inline-block rounded px-2 py-0.5 text-sm font-semibold text-white ${bg}`}>{label}</p>
      {children}
    </article>
  );
}

const Trade = ({ data, first }) => (
  <>
    <p>{first} rise about <b>{data.needed.toFixed(1)}%</b>. Its normal move is about {data.normal.toFixed(0)}%.</p>
    <p className="mt-2 text-sm">Safe plan: {data.plan.qty} shares. You can lose <b className="text-loss">{rupees(-data.plan.loss)}</b> or
      earn <b className="text-gain">{rupees(data.plan.win)}</b>.</p>
  </>
);

export default function BeginnerHome() {
  const { user } = useAuth();
  const { prices, trades, reload } = useLive();
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  const [candles, setCandles] = useState([]);
  const symbol = 'DEMO-IT';

  const makePlan = (money, profit) =>
    api('/plan', 'POST', { money, profit }).then((p) => { setPlan(p); setError(p.error ?? ''); }).catch((e) => setError(e.message));

  useEffect(() => {
    makePlan(10000, 1000);
    api(`/stocks/${symbol}/candles`).then(setCandles);
  }, []);

  const open = trades.find((t) => t.status === 'open' && t.symbol === symbol);
  const lines = useMemo(() => (open ? [
    { price: open.entry, color: '#14304a', title: 'Entry' },
    { price: open.stopLoss, color: '#b3372f', title: 'Stop-loss' },
    ...(open.target ? [{ price: open.target, color: '#1d7f4e', title: 'Target' }] : []),
  ] : []), [open?._id]); // redraw only when the open trade changes

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <form className="flex flex-wrap items-end gap-4" onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        makePlan(Number(f.get('money')), Number(f.get('profit')));
      }}>
        <label className="font-medium">I have (₹)<input name="money" type="number" defaultValue="10000" min="500" className="field mt-1 text-xl" /></label>
        <label className="font-medium">I want a profit of (₹)<input name="profit" type="number" defaultValue="1000" min="1" className="field mt-1 text-xl" /></label>
        <button className="btn py-3">Check my goal</button>
        {error && <p role="alert" className="font-medium text-loss">{error}</p>}
      </form>

      {plan && !plan.error && (
        <section className="grid gap-4 md:grid-cols-3">
          <Route title="Intraday" time="same day" data={plan.intraday}><Trade data={plan.intraday} first="In one day, a stock must" /></Route>
          <Route title="Stock" time="weeks to months" data={plan.stock}><Trade data={plan.stock} first="A stock must" /></Route>
          <Route title="Long term" time={`${plan.longTerm.years} years`} data={plan.longTerm}>
            <p>After {plan.longTerm.years} years your money could become:</p>
            <ul className="mt-1 text-sm">{plan.longTerm.results.map((r) => <li key={r.rate}>{r.rate}% a year: <b>{rupees(r.value)}</b></li>)}</ul>
          </Route>
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-[1.6fr_1fr]">
        <div className="rounded-lg bg-white p-4">
          <h2 className="mb-2 text-lg font-bold">Practise on {symbol}</h2>
          <PriceChart candles={candles} live={prices[symbol]} lines={lines} height={290} />
        </div>
        <div className="rounded-lg bg-white p-4">
          <h2 className="text-lg font-bold">Practice trade</h2>
          <p className="mb-3 text-sm">{Math.min(user.practiceTrades, 10)} of 10 done. After 10, you are ready for Expert Mode.</p>
          <TradeForm mode="beginner" symbol={symbol} price={prices[symbol]?.close} onDone={reload} />
        </div>
      </section>
      <section className="rounded-lg bg-white p-4">
        <h2 className="mb-2 text-lg font-bold">My trades</h2>
        <TradeList trades={trades} prices={prices} onDone={reload} />
      </section>
    </main>
  );
}
