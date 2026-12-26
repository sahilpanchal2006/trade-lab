import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Term({ name }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return <span className="term-wrap"><button type="button" className="term" aria-expanded={open} onClick={() => setOpen(!open)}>{t(name)}</button>
    {open && <span role="note" className="term-definition">{t(`term.${name}`)}<button type="button" onClick={() => setOpen(false)} aria-label={t('close')}>×</button></span>}</span>;
}
