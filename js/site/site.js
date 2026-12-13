import { createDesk } from './desk/desk.js';
import { createBerry } from './berry.js';
import { openPanel, closePanel } from './panels/panel.js';
import work from './panels/work.js';
import about from './panels/about.js';
import lab from './panels/lab.js';
import contact from './panels/contact.js';
import doodle from './panels/doodle.js';

/** The rooms of the site. The nav and the desk objects both open these. */
export const PANELS = { work, about, lab, contact, doodle };
const NAV = ['work', 'about', 'lab', 'contact'];
// which desk object each panel grows out of
const ORIGIN = { work: 'laptop', about: 'scrapbook', lab: 'window', contact: 'phone', doodle: 'doodle' };

const DOODLE_KEY = 'akk:doodles';
let desk = null;
let berry = null;

function open(id, origin) {
  if (!PANELS[id]) return;
  openPanel(PANELS[id], origin || desk?.objectFor(ORIGIN[id]), { onPin, onClose: () => berry?.react(`after:${id}`) });
}

/* pinned doodles live in this browser only */
function savedDoodles() {
  try { return JSON.parse(localStorage.getItem(DOODLE_KEY)) || []; } catch { return []; }
}
function pinDoodle(src) {
  desk?.addObject(`<img src="${src}" alt="a visitor's doodle"><span class="hand">a doodle ♡</span>`, {
    cls: 'obj--pinned',
    x: 32 + Math.random() * 36,
    y: Math.random() < 0.5 ? 24 + Math.random() * 6 : 66 + Math.random() * 6,   // above or below the name
    rot: Math.random() * 16 - 8,
  });
}
function onPin(src) {
  const list = [src, ...savedDoodles()].slice(0, 4);
  try { localStorage.setItem(DOODLE_KEY, JSON.stringify(list)); } catch { /* full or blocked */ }
  closePanel();
  setTimeout(() => pinDoodle(src), 350);
  berry?.react('pin');
}

/** Build the portfolio DOM. Runs before the intro so the hero can be measured. */
export function initSite() {
  const list = document.getElementById('nav-links');
  list.innerHTML = NAV.map(
    (id, i) => `<li><button type="button" data-open="${id}"><span class="idx">0${i + 1}</span>${PANELS[id].label}</button></li>`
  ).join('');
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) open(b.dataset.open);
  });

  if (window.gsap) {
    const deskEl = document.getElementById('top');
    desk = createDesk(deskEl, { onOpen: open, onEvent: (type, b) => berry?.onDesk(type, b) });
    berry = createBerry(deskEl, desk);
    document.getElementById('tidy').addEventListener('click', () => { desk.tidy(); berry?.react('tidy'); });
    document.getElementById('shake').addEventListener('click', () => { desk.shake(); berry?.react('shake'); });
  }
}

/**
 * Bring the homepage in. Called by the intro at the hand-off moment, while the
 * particle name is still on screen, so the real <h1> fades in right underneath it.
 */
export function revealSite({ quick = false } = {}) {
  const body = document.body;
  const gsap = window.gsap;

  if (!gsap) {
    body.classList.remove('is-intro');
    return;
  }

  const title = document.getElementById('hero-title');
  const rest = ['.hero__lede', '.desk__hint', '.desk__tools'];

  const tl = gsap.timeline();
  tl.fromTo(title, { opacity: 0 }, { opacity: 1, duration: quick ? 0.8 : 1.4, ease: 'power2.out' }, 0)
    .fromTo('.nav', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out' }, quick ? 0.1 : 0.6)
    .fromTo(rest, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, quick ? 0.6 : 1.6)
    .set('.desk__stage', { opacity: 1 }, 0);

  desk?.dropIn({ quick });
  berry?.start(quick ? 1.6 : 2.8);
  savedDoodles().forEach((src, i) => setTimeout(() => pinDoodle(src), (quick ? 900 : 2200) + i * 200));

  body.classList.remove('is-intro');
  return tl;
}
