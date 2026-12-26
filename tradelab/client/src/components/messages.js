export function localizeMessage(message, t) {
  const risk = /^This order exceeds your ([\d.]+)% practice risk limit\./.exec(message);
  if (risk) return t('riskExceeded', { percent: risk[1] });
  const cooldown = /^You recently closed a losing trade\. Pause for (\d+) seconds/.exec(message);
  if (cooldown) return t('cooldownWarning', { seconds: cooldown[1] });
  return t(message, { defaultValue: message });
}
