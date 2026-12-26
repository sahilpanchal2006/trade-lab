import { useEffect, useMemo, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { ArcElement, Chart, Legend, Tooltip } from 'chart.js';
import { api, rupees } from '../api.js';
import { useLive } from '../hooks/useLive.js';
import PriceChart from '../components/PriceChart.jsx';
import TradeForm from '../components/TradeForm.jsx';
import TradeList from '../components/TradeList.jsx';

Chart.register(ArcElement, Legend, Tooltip);
const COLOURS = ['#5fb3d4', '#e0a458', '#7bc29a', '#c98bb9', '#9aa8b5'];
const pct = (n) => `${n.toFixed(1)}%`;

const Panel = ({ title, children }) => (
  <section className="rounded-lg bg-[#152a3d] p-4"><h2 className="mb-3 font-semibold">{title}</h2>{children}</section>
);
const Facts = ({ rows }) => (
  <dl className="space-y-1.5 text-sm">
    {rows.map(([k, v]) => <div key={k} className="flex justify-between"><dt>{k}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>)}
  </dl>
);

export default function ExpertHome() {
  const { prices, trades, reload } = useLive();
  const [symbol, setSymbol] = useState('DEMO-IT');
  const [d, setD] = useState(null);
  const [mix, setMix] = useState(null);

  useEffect(() => { api('/expert/optimize').then(setMix); }, []);
  useEffect(() => {
    let current = true;
    Promise.all([`/stocks/${symbol}/candles`, `/expert/indicators/${symbol}`, `/expert/backtest/${symbol}`, `/expert/forecast/${symbol}`]
      .map((p) => api(p))).then(([candles, ind, test, guess]) => {
      const last = (v) => v.slice(-candles.length);
      if (current) setD({ candles, sma20: last(ind.sma20), sma50: last(ind.sma50), rsi: ind.rsi.at(-1), macd: ind.macd.line.at(-1), signal: ind.macd.signal.at(-1), test, guess });
    });
    return () => { current = false; };
  }, [symbol]);

  const averages = useMemo(() => (d ? [{ data: d.sma20, color: '#5fb3d4' }, { data: d.sma50, color: '#e0a458' }] : []), [d]);

  return (
    <main className="mx-auto max-w-7xl space-y-4 p-4">
      <nav aria-label="Watchlist" className="flex flex-wrap gap-2">
        {Object.entries(prices).map(([s, p]) => (
          <button key={s} onClick={() => setSymbol(s)} aria-pressed={s === symbol}
            className={`rounded px-3 py-2 text-left text-sm ${s === symbol ? 'bg-teal' : 'bg-[#152a3d]'}`}>
            {s} <b className="ml-2 tabular-nums">{rupees(p.close, 2)}</b>
          </button>
        ))}
      </nav>
      <div className="grid gap-4 lg:grid-cols-[2.4fr_1fr]">
        <Panel title={<>{symbol} <span className="ml-3 text-sm font-normal text-[#5fb3d4]">20-day average</span> <span className="ml-2 text-sm font-normal text-[#e0a458]">50-day average</span></>}>
          {d && <PriceChart dark candles={d.candles} live={prices[symbol]} averages={averages} height={330} />}
        </Panel>
        <Panel title="Order"><TradeForm mode="expert" symbol={symbol} price={prices[symbol]?.close} onDone={reload} /></Panel>
      </div>
      {d && mix && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Panel title="Indicators"><Facts rows={[['RSI (14)', d.rsi.toFixed(1)], ['MACD', d.macd.toFixed(2)], ['MACD signal', d.signal.toFixed(2)]]} /></Panel>
          <Panel title="Backtest: 20/50 crossover"><Facts rows={[['Trades', d.test.trades], ['Win rate', pct(d.test.winRate)], ['Return', pct(d.test.returnPct)], ['Biggest fall', pct(d.test.worstFallPct)], ['Buy and hold', pct(d.test.buyAndHoldPct)]]} /></Panel>
          <Panel title="Forecast: next step"><Facts rows={[['Chance of rise', pct(d.guess.upChance)], ['Past accuracy', pct(d.guess.accuracy)], ['Simple guess', pct(d.guess.simpleGuess)]]} />
            <p className="mt-3 text-sm text-amber-300">{d.guess.accuracy > d.guess.simpleGuess ? 'Better than a simple guess in the test.' : 'Not better than a simple guess. Do not trust it.'}</p></Panel>
          <Panel title="Optimized mix"><div className="mx-auto h-40"><Doughnut
            data={{ labels: Object.keys(mix.weights), datasets: [{ data: Object.values(mix.weights), backgroundColor: COLOURS, borderWidth: 0 }] }}
            options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#e2e8f0', boxWidth: 10 } } } }} /></div></Panel>
        </div>
      )}
      <Panel title="Trades"><TradeList trades={trades} prices={prices} onDone={reload} /></Panel>
    </main>
  );
}
