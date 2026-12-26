import { useTranslation } from 'react-i18next';
export default function ModePicker({ value, onChange }) {
  const { t } = useTranslation();
  return <fieldset><legend className="mb-2 font-semibold">{t('openInMode')}</legend><div className="form-grid">{['beginner', 'expert'].map((mode) => <label key={mode} className={`mode-option ${value === mode ? 'selected' : ''}`}>
    <span><input type="radio" name="mode" value={mode} checked={value === mode} onChange={() => onChange(mode)} /><b>{t(mode)}</b></span><small>{t(`${mode}ModeDescription`)}</small>
  </label>)}</div></fieldset>;
}
