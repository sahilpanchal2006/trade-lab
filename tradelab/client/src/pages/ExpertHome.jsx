import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Doughnut } from 'react-chartjs-2';
import { ArcElement, Chart, Legend, Tooltip } from 'chart.js';
import { rupees } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLive } from '../hooks/useLive.jsx';
import { useResource } from '../hooks/useResource.js';
import PriceChart from '../components/PriceChart.jsx';
import TradeForm from '../components/TradeForm.jsx';
import TradeList from '../components/TradeList.jsx';
import { PageHeader, Panel, Loading, ErrorNotice, Empty, DownloadButton } from '../components/UI.jsx';
Chart.register(ArcElement, Legend, Tooltip);
const colors = ['#46c9ac', '#6daaf4', '#e5b368', '#be9bec', '#dd7e9e', '#97abbd'];
const pct = (number) => Number.isFinite(number) ? `${number.toFixed(1)}%` : '—';
function Facts({ rows }) { return <dl className="facts">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>; }
function IndexForecast({ symbol, bucket }) {
  const { t } = useTranslation();
  const { data, error, loading } = useResource(`/expert/forecast/${encodeURIComponent(symbol)}?sample=${bucket}`);
  return <Panel title={symbol}><ErrorNotice error={error} />{loading && !data && <Loading />}{data && <><Facts rows={[[t('chanceUp'), pct(data.upChance)], [t('pastAccuracy'), pct(data.accuracy)], [t('simpleGuess'), pct(data.simpleGuess)]]} /><p className="muted text-sm mt-3">{symbol.startsWith('DEMO-') ? t('syntheticIndex') : t('historicalIndex')} · {data.testedDays} {t('testedDays')}</p></>}</Panel>;
}
export default function ExpertHome() {
  const { t } = useTranslation(), { user } = useAuth();
  const { prices, trades, reload, status, cycle } = useLive();
  const [choice, setChoice] = useState(''), [draft, setDraft] = useState(null);
  const names = Object.keys(prices), symbol = names.includes(choice) ? choice : names[0];
  const bucket = `${cycle}-${Math.floor((status?.step || 0) / 5)}`;
  const market = useResource(symbol ? `/expert/dashboard/${encodeURIComponent(symbol)}?sample=${bucket}` : null);
  const mix = useResource(`/expert/optimize?risk=${user.riskLevel}&cycle=${cycle}`);
  const data = market.data;
  const averages = useMemo(() => data ? [{ data: data.sma20, color: '#6daaf4' }, { data: data.sma50, color: '#e5b368' }] : [], [data]);
  const lines = useMemo(() => draft ? [{ price: prices[symbol]?.close, color: '#6daaf4', title: t('entry') }, { price: draft.stopLoss, color: '#ef7c83', title: t('stopLoss') }, { price: draft.target, color: '#46c9ac', title: t('target') }].filter((line) => line.price > 0) : [], [draft, prices[symbol]?.close, t]);
  const watched = user.watchlist?.filter((name) => prices[name]);
  const display = watched?.length ? [...new Set([...watched, symbol])] : names;
  return <div className="page-stack"><PageHeader title={t('expertDashboard')} description={t('expertDescription')}><DownloadButton path="/reports/trades.pdf" filename="tradelab-trades.pdf">{t('tradeReport')}</DownloadButton></PageHeader>
    <nav className="price-bar" aria-label={t('watchlist')}>{display.map((name) => <button key={name} className={symbol === name ? 'selected' : ''} aria-pressed={symbol === name} onClick={() => { setChoice(name); setDraft(null); }}><span>{name}</span><b>{rupees(prices[name]?.close, 2)}</b></button>)}
      <label className="sr-only" htmlFor="stock-choice">{t('chooseStock')}</label><select id="stock-choice" className="field" value={symbol || ''} onChange={(event) => { setChoice(event.target.value); setDraft(null); }}>{names.map((name) => <option key={name}>{name}</option>)}</select></nav>
    <ErrorNotice error={market.error || mix.error} />{!symbol && <Empty>{t('noMarketData')}</Empty>}
    {symbol && <div className="trading-grid"><Panel title={`${symbol} · ${t('movingAverages')}`}>{market.loading && !data && <Loading />}{data && <PriceChart dark candles={data.candles} live={prices[symbol]} lines={lines} averages={averages} height={380} />}</Panel>
      <Panel title={t('order')}><TradeForm key={symbol} mode="expert" symbol={symbol} price={prices[symbol]?.close} onDone={reload} onLevels={setDraft} /></Panel></div>}
    {data && <div className="tools-grid"><Panel title={t('indicators')}><Facts rows={[[t('rsi'), data.rsi?.toFixed(1) ?? '—'], [t('macd'), data.macd?.toFixed(2) ?? '—'], [t('macdSignal'), data.signal?.toFixed(2) ?? '—']]} /></Panel>
      <Panel title={t('backtest')}><Facts rows={[[t('trades'), data.test.trades], [t('winRate'), pct(data.test.winRate)], [t('return'), pct(data.test.returnPct)], [t('maxDrawdown'), pct(data.test.worstFallPct)], [t('buyHold'), pct(data.test.buyAndHoldPct)]]} /></Panel>
      <Panel title={t('forecast')}><Facts rows={[[t('chanceUp'), pct(data.guess.upChance)], [t('pastAccuracy'), pct(data.guess.accuracy)], [t('simpleGuess'), pct(data.guess.simpleGuess)]]} /><p className="notice mt-4">{t(data.guess.accuracy > data.guess.simpleGuess ? 'beatsBaseline' : 'belowBaseline')}</p></Panel>
      <Panel title={t('optimizer')}>{mix.data && <><div className="h-44"><Doughnut data={{ labels: Object.keys(mix.data.weights), datasets: [{ data: Object.values(mix.data.weights), backgroundColor: colors, borderWidth: 0 }] }} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#d6e2f0', boxWidth: 10 } } } }} /></div><p className="muted text-sm mt-3">{t('riskLevel')}: {t(user.riskLevel)} · {t('annualRisk')}: {pct(mix.data.risk)}</p>{!mix.data.withinLimit && <p className="notice mt-3">{t('noMixWithinRisk')}</p>}</>}</Panel></div>}
    <div><h2 className="section-heading mb-4">{t('indexForecasts')}</h2><div className="two-column">{names.filter((name) => /NIFTY50|SENSEX/.test(name)).map((name) => <IndexForecast key={name} symbol={name} bucket={bucket} />)}</div></div>
    <Panel title={t('trades')}><TradeList trades={trades} prices={prices} onDone={reload} /></Panel>
  </div>;
}
