import { useTranslation } from 'react-i18next';
import { rupees } from '../api.js';

export default function RiskResult({ result }) {
  const { t } = useTranslation();
  if (!result) return null;
  return <div className="risk-result" role="status"><div className="stats-grid compact"><div><span>{t('estimatedLoss')}</span><b className="danger">{rupees(result.loss, 2)}</b></div>
    <div><span>{t('netProfit')}</span><b className="gain">{rupees(result.profit, 2)}</b></div><div><span>{t('safeShares')}</span><b>{result.safeQty}</b></div></div>
    <dl className="facts mt-3"><div><dt>{t('riskBudget')}</dt><dd>{rupees(result.maxLoss, 2)}</dd></div><div><dt>{t('cashBlocked')}</dt><dd>{rupees(result.blocked, 2)}</dd></div>
      <div><dt>{t('rewardRisk')}</dt><dd>{result.rewardRisk ?? '—'}</dd></div></dl>
    <details className="mt-3"><summary>{t('chargeBreakdown')}</summary><dl className="facts mt-2">{Object.entries(result.charges).map(([key, value]) => <div key={key}><dt>{t(`charge.${key}`)}</dt><dd>{rupees(value, 2)}</dd></div>)}</dl></details>
    <p className="muted text-sm mt-3">{t('chargesEstimate')}</p></div>;
}
