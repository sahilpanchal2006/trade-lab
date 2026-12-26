import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, rupees } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLive } from '../hooks/useLive.jsx';
import { useResource } from '../hooks/useResource.js';
import PriceChart from '../components/PriceChart.jsx';
import TradeForm from '../components/TradeForm.jsx';
import TradeList from '../components/TradeList.jsx';
import Term from '../components/Term.jsx';
import { PageHeader, Panel, ErrorNotice, Empty, DownloadButton, Loading } from '../components/UI.jsx';

function RouteCard({ name, data, children }) {
  const { t } = useTranslation();
  return <Panel><h2>{t(name)}</h2><span className={`badge badge-${data.colour}`}>{t(`reality.${data.colour}`)}</span>{children}</Panel>;
}
function TradePlan({ data }) {
  const { t } = useTranslation();
  return <><p className="mt-4">{t('riseNeeded', { needed: data.needed.toFixed(1), normal: data.normal.toFixed(1) })}</p>
    <div className="loss-first mt-4"><p>{t('couldLose')} <b className="danger">{rupees(-data.plan.loss, 2)}</b></p><p>{t('couldEarn')} <b className="gain">{rupees(data.plan.win, 2)}</b></p></div>
    <p className="muted text-sm mt-3">{t('planShares', { qty: data.plan.qty })}</p></>;
}
export default function BeginnerHome() {
  const { t } = useTranslation(), { user } = useAuth();
  const { prices, trades, reload, cycle } = useLive();
  const symbol = user.watchlist?.find((item) => prices[item]) || Object.keys(prices)[0];
  const history = useResource(symbol ? `/stocks/${encodeURIComponent(symbol)}/candles?cycle=${cycle}` : null);
  const [plan, setPlan] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [draft, setDraft] = useState(null);
  async function makePlan(values) {
    if (!symbol) return;
    setBusy(true); setError('');
    try { const result = await api('/plan', 'POST', { ...values, symbol }); setPlan(result.error ? null : result); setError(result.error || ''); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  useEffect(() => { setPlan(null); setDraft(null); if (symbol) makePlan({ money: 10000, profit: 1000, years: 5, days: 20 }); }, [symbol]);
  const open = trades.find((trade) => trade.status === 'open' && trade.symbol === symbol);
  const lines = useMemo(() => {
    const setup = draft ? { entry: prices[symbol]?.close, ...draft } : open;
    if (!setup) return [];
    return [{ price: setup.entry, color: '#5999c3', title: t('entry') }, { price: setup.stopLoss, color: '#c84848', title: t('stopLoss') }, { price: setup.target, color: '#169d74', title: t('target') }].filter((line) => line.price > 0);
  }, [open, draft, prices[symbol]?.close, t]);
  const report = plan ? `/reports/plan.pdf?${new URLSearchParams({ money: plan.money, profit: plan.profit, symbol: plan.symbol, years: plan.longTerm.years, asOf: plan.asOf })}` : '';
  return <div className="page-stack"><PageHeader title={t('beginnerWelcome')} description={t('beginnerDescription')} />
    {!user.riskScore && <Link className="notice block" to="/risk">{t('takeRiskQuiz')}</Link>}
    <Panel title={t('moneyGoal')}><form className="inline-form" onSubmit={(event) => { event.preventDefault(); makePlan(Object.fromEntries(new FormData(event.currentTarget))); }}>
      <label className="grow">{t('iHave')}<input name="money" className="field text-xl" type="number" min="500" max="100000000" defaultValue="10000" required /></label>
      <label className="grow">{t('iWant')}<input name="profit" className="field text-xl" type="number" min="1" defaultValue="1000" required /></label>
      <label>{t('years')}<input name="years" className="field" type="number" min="1" max="60" defaultValue="5" required /></label>
      <button className="btn" disabled={busy || !symbol}>{busy ? t('loading') : t('checkGoal')}</button></form><ErrorNotice error={error} />
      {plan && <p className="muted text-sm mt-4">{plan.symbol} · {t('entry')}: {rupees(plan.price, 2)} · {plan.asOf} · {t('dailyMove')}: {plan.dailyMove.toFixed(2)}%</p>}</Panel>
    {plan && <><div className="route-grid"><RouteCard name="intraday" data={plan.intraday}><TradePlan data={plan.intraday} /></RouteCard><RouteCard name="stockRoute" data={plan.stock}><TradePlan data={plan.stock} /></RouteCard>
      <RouteCard name="longTerm" data={plan.longTerm}><p className="mt-4">{t('longTermValues', { years: plan.longTerm.years })}</p><dl className="facts mt-3">{plan.longTerm.results.map((row) => <div key={row.rate}><dt>{row.rate}%</dt><dd>{rupees(row.value)}</dd></div>)}</dl><p className="muted text-sm mt-3">{t('returnsAssumed')}</p></RouteCard></div>
      <DownloadButton path={report} filename="tradelab-plan.pdf">{t('downloadPlan')}</DownloadButton></>}
    {!symbol ? <Empty>{t('noMarketData')}</Empty> : <div className="trading-grid"><Panel title={`${t('practiceOn')} ${symbol}`}><ErrorNotice error={history.error} />{history.loading && <Loading />}
      {history.data && <PriceChart candles={history.data} live={prices[symbol]} lines={lines} height={360} />}<div className="term-list mt-4"><Term name="entry" /><Term name="stopLoss" /><Term name="target" /><Term name="intraday" /></div></Panel>
      <Panel title={t('practiceTrade')}><p className="muted text-sm mb-3">{t('practiceProgress', { count: Math.min(10, user.practiceTrades) })}</p><progress className="practice-progress" value={Math.min(user.practiceTrades, 10)} max="10" aria-label={t('practiceTrades')} />
        <TradeForm key={symbol} mode="beginner" symbol={symbol} price={prices[symbol]?.close} onDone={reload} onLevels={setDraft} /></Panel></div>}
    <Panel title={t('myTrades')}><TradeList trades={trades} prices={prices} onDone={reload} /></Panel>
  </div>;
}
