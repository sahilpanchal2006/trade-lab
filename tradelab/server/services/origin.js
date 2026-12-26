export function allowedOrigin(origin, host) {
  if (!origin) return true;
  const allowed = new Set([`http://${host}`, `https://${host}`, process.env.APP_ORIGIN]);
  if (process.env.NODE_ENV !== 'production') {
    allowed.add('http://localhost:5173'); allowed.add('http://127.0.0.1:5173');
  }
  return allowed.has(origin);
}
