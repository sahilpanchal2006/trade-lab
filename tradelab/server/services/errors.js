export function fail(status, message) {
  return Object.assign(new Error(message), { status });
}

export async function fetchJson(url, options = {}) {
  const { timeoutMs = 15000, ...fetchOptions } = options;
  let response;
  try {
    response = await fetch(url, { ...fetchOptions, signal: AbortSignal.timeout(timeoutMs) });
  } catch {
    throw fail(502, 'The data provider is unavailable. Please try again later.');
  }
  if (!response.ok) throw fail(502, 'The data provider could not complete the request.');
  return response.json();
}
