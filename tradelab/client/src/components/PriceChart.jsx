import { useEffect, useRef } from 'react';
import { CandlestickSeries, LineSeries, createChart } from 'lightweight-charts';

const time = (date) => date.includes('T') ? Math.floor(Date.parse(date) / 1000) : date;
const bar = (c) => ({ time: time(c.date), open: c.open, high: c.high, low: c.low, close: c.close });
const EMPTY = [];

// lines: [{ price, color, title }]   averages: [{ data, color }]
export default function PriceChart({ candles, live, lines = EMPTY, averages = EMPTY, dark = false, height = 300 }) {
  const box = useRef(null);
  const main = useRef(null);
  const last = useRef('');

  useEffect(() => {
    if (!candles.length) return;
    const chart = createChart(box.current, {
      autoSize: true,
      layout: { background: { color: dark ? '#152a3d' : '#ffffff' }, textColor: dark ? '#cbd5e1' : '#14304a' },
      grid: { vertLines: { visible: false }, horzLines: { color: dark ? '#22394f' : '#e6edf1' } },
    });
    main.current = chart.addSeries(CandlestickSeries, {
      upColor: '#2e9e68', downColor: '#d0564c', borderVisible: false, wickUpColor: '#2e9e68', wickDownColor: '#d0564c',
    });
    main.current.setData(candles.map(bar));
    last.current = candles.at(-1).date;
    lines.forEach((l) => main.current.createPriceLine({ ...l, lineWidth: 2, axisLabelVisible: true }));
    averages.forEach((a) => {
      const line = chart.addSeries(LineSeries, { color: a.color, lineWidth: 2, priceLineVisible: false, lastValueVisible: false });
      line.setData(candles.flatMap((c, i) => (a.data[i] == null ? [] : [{ time: time(c.date), value: a.data[i] }])));
    });
    chart.timeScale().setVisibleLogicalRange({ from: candles.length - 90, to: candles.length + 3 });
    return () => { chart.remove(); main.current = null; };
  }, [candles, lines, averages, dark]);

  // Add each new replay candle without drawing the chart again
  useEffect(() => {
    if (!main.current || !live?.date || live.date < last.current) return;
    main.current.update(bar(live));
    last.current = live.date;
  }, [live]);

  return <div ref={box} style={{ height }} />;
}
