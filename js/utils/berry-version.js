/** Berry trains a little every visit: visit 3 → v0.3, visit 12 → v1.2. */
export const VISITS_KEY = 'akk:berry-visits';

export function readVisits() {
  try { return Math.max(1, parseInt(localStorage.getItem(VISITS_KEY), 10) || 1); } catch { return 1; }
}

export function bumpVisits() {
  let v = 1;
  try {
    v = (parseInt(localStorage.getItem(VISITS_KEY), 10) || 0) + 1;
    localStorage.setItem(VISITS_KEY, String(v));
  } catch { /* storage blocked: every visit is the first */ }
  return v;
}

export const berryVersion = (visits) => `v${Math.floor(visits / 10)}.${visits % 10}`;
