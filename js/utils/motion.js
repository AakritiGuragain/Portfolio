const SEEN_KEY = 'akk:intro-seen';

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isSmallScreen = () =>
  window.matchMedia('(max-width: 700px)').matches;

/**
 * Which version of the portal to play:
 *  'full'  – default: she sleeps → hold to wake → dive into her eye → name
 *  'short' – void → name only (only via ?intro=short)
 *  'none'  – reduced motion, or a deep link (#work etc.)
 * Force one with ?intro=full | short | none (handy while developing).
 */
export function introMode() {
  const params = new URLSearchParams(location.search);
  if (params.has('intro')) return params.get('intro') || 'full';
  if (prefersReducedMotion()) return 'none';
  if (location.hash && location.hash !== '#top') return 'none';
  // she is the front door: every fresh load starts with her asleep
  // ("skip intro" / Esc are always there for people in a hurry)
  return 'full';
}

export function markIntroSeen() {
  try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* ignore */ }
}

/** Resolve when the display fonts are ready, or after `ms`, whichever comes first. */
export function fontsReady(ms = 2500) {
  if (!document.fonts) return Promise.resolve();
  const loads = Promise.all([
    document.fonts.load('800 100px "Bricolage Grotesque"'),
    document.fonts.load('400 100px "Instrument Serif"'),
    document.fonts.load('500 20px "Caveat"'),
    document.fonts.load('italic 400 100px "Instrument Serif"'),
    document.fonts.load('300 12px "JetBrains Mono"'),
  ]).catch(() => {});
  return Promise.race([loads, new Promise((r) => setTimeout(r, ms))]);
}
