// Offline share payloads live in the fragment, which is never sent in HTTP requests.
// Keep legacy query links readable, then remove their personal data after import.
const PROFILE_KEYS = [
  'name', 'passport', 'gender', 'room', 'bus', 'hotelKey', 'hotel', 'address',
  'hotelPhone', 'supName', 'supPhone', 'trip', 'code', 'stage', 'meeting', 'med',
  'payPlan', 'payTarget', 'payPaid', 'payDown', 'payCount', 'payStart', 'payDeparture', 'payTurn', 'token',
];

export function readProfileLink(url: URL): URLSearchParams {
  const params = new URLSearchParams(url.search);
  const fragment = new URLSearchParams(url.hash.slice(1));
  for (const key of PROFILE_KEYS) {
    const value = fragment.get(key);
    if (value !== null) params.set(key, value);
  }
  return params;
}

export function cleanProfileLink(url: URL): URL {
  const clean = new URL(url);
  for (const key of PROFILE_KEYS) clean.searchParams.delete(key);
  const fragment = new URLSearchParams(clean.hash.slice(1));
  if (PROFILE_KEYS.some((key) => fragment.has(key))) {
    for (const key of PROFILE_KEYS) fragment.delete(key);
    clean.hash = fragment.toString();
  }
  return clean;
}
