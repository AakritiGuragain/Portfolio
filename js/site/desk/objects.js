/**
 * Everything lying on the desk. Each object is plain HTML/SVG + CSS (css/desk.css).
 *
 *   x, y      where its centre rests, in % of the desk (m: [x, y] on small screens)
 *   rot       resting tilt in degrees
 *   action    'panel:<id>' opens a panel · anything else just wiggles
 *   mobile    false = left off small screens
 *   feel      physics: rest (bounciness), fr (friction per frame), mass
 *
 * To add an object: add an entry here and a style block in desk.css.
 */

/* a mini titi: same bob, same watching flower, same ink tears and too-wide smile as the intro */
const FACE = `
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 14 C50 9 51 6 51 3" class="f-line f-thin"/>
    <circle cx="51" cy="3" r="3.6" class="f-flower"/>
    <circle cx="51" cy="3" r="1.3" class="f-pupil"/>
    <circle cx="50" cy="56" r="34" class="f-skin"/>
    <path d="M17 66 C15 35 31 20 50 20 C69 20 85 35 83 66 C82 69 79 69 79 66 C79 52 76 45 72 42 Q66 46 61 43 Q56 47 50 43 Q44 47 39 43 Q34 46 28 42 C24 45 21 52 21 66 C21 69 18 69 17 66Z" class="f-hair"/>
    <ellipse cx="50" cy="31" rx="3" ry="5" class="f-white"/>
    <g data-look="0.8"><circle cx="50" cy="31" r="1.4" class="f-pupil"/></g>
    <path d="M31 62 Q38 68 45 62 Q38 65 31 62Z" class="f-bag"/>
    <path d="M55 62 Q62 68 69 62 Q62 65 55 62Z" class="f-bag"/>
    <path d="M36 62 q0.6 7 -0.3 13" class="f-tear"/>
    <path d="M64 62 q0.6 9 -0.3 17" class="f-tear"/>
    <circle cx="38" cy="56" r="7" class="f-white"/>
    <circle cx="62" cy="56" r="7" class="f-white"/>
    <g data-look="2.2"><circle cx="38" cy="56" r="1.8" class="f-pupil"/></g>
    <g data-look="2.2"><circle cx="62" cy="56" r="1.8" class="f-pupil"/></g>
    <path d="M36 69 Q50 82 64 69 Q50 75 36 69Z" class="f-mouth"/>
    <path d="M38 70 L40 73 L42 71 L44 74 L46 72 L48 74.5 L50 72.5 L52 74.5 L54 72 L56 74 L58 71 L60 73 L62 70" class="f-teeth"/>
  </svg>`;


export const OBJECTS = [
  {
    id: 'sticky', x: 12, y: 28, m: [27, 22], rot: -6,
    feel: { rest: 0.4, fr: 0.88 },
    html: `<p class="hand">hi, I'm <b>Aakriti</b>!<br>I teach machines<br>to see things.<br><span class="sticky__small">everything on this desk moves.<br>tap things to open them ↘</span></p>`,
  },
  {
    id: 'doodle', x: 50, y: 15, m: [18, 38], rot: 4, action: 'panel:doodle',
    feel: { rest: 0.4, fr: 0.9 },
    html: `<div class="pad-mini__rings" aria-hidden="true">${'<i></i>'.repeat(6)}</div>
           <svg viewBox="0 0 100 60" class="pad-mini__art" aria-hidden="true"><path d="M50 50 C20 30 25 8 42 14 C48 16 50 22 50 24 C50 22 52 16 58 14 C75 8 80 30 50 50Z"/></svg>
           <span class="obj__tag hand">leave a doodle</span>`,
  },
  {
    id: 'paperclip', x: 67, y: 13, rot: 32, mobile: false,
    feel: { rest: 0.5, fr: 0.9, mass: 0.4 },
    html: `<svg viewBox="0 0 40 110" aria-hidden="true"><path d="M28 30 V88 a9 9 0 0 1 -18 0 V18 a13 13 0 0 1 26 0 V80 a4 4 0 0 1 -8 0 V32"/></svg>`,
  },
  {
    id: 'laptop', x: 84, y: 27, m: [74, 18], rot: 6, action: 'panel:work',
    feel: { rest: 0.4, fr: 0.88, mass: 1.6 },
    html: `<div class="laptop-mini__screen"><i></i><i></i><i></i><span class="hand">work</span></div>
           <div class="laptop-mini__base"></div>
           <span class="obj__tag mono">01 · work</span>`,
  },
  {
    id: 'scrapbook', x: 14, y: 70, m: [24, 64], rot: -7, action: 'panel:about',
    feel: { rest: 0.4, fr: 0.89, mass: 1.3 },
    html: `<div class="scrap__rings" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
           <div class="scrap__cover"><span class="scrap__star" aria-hidden="true">★</span><b class="hand">ScRaPBOOK</b><span class="hand scrap__name">aakriti</span>
             <div class="scrap__face">${FACE}</div></div>
           <div class="scrap__tabs" aria-hidden="true"><i></i><i></i><i></i></div>
           <span class="obj__tag mono">02 · about</span>`,
  },
  {
    id: 'ball', x: 34, y: 82, rot: 0, mobile: false,
    feel: { rest: 0.95, fr: 0.985, mass: 0.6 },
    html: `<span class="ball__shine"></span><span class="ball__label mono">neuron</span>`,
  },
  {
    id: 'phone', x: 55, y: 79, m: [55, 80], rot: -4, action: 'panel:contact',
    feel: { rest: 0.35, fr: 0.87, mass: 1.6 },
    html: `<div class="phone-mini__handset"></div>
           <div class="phone-mini__body"><div class="phone-mini__dial">${'<i></i>'.repeat(8)}<b></b></div></div>
           <span class="obj__tag mono">04 · contact</span>`,
  },
  {
    id: 'berry', x: 72, y: 76, m: [84, 37], rot: -4, action: 'berry',
    feel: { rest: 0.75, fr: 0.9, mass: 0.7 },
    html: `<div class="berry-mini">${FACE}</div><span class="berry-tag mono">titi v0.1</span>`,
  },
  {
    id: 'window', x: 87, y: 68, m: [79, 61], rot: 5, action: 'panel:lab',
    feel: { rest: 0.4, fr: 0.89, mass: 1.3 },
    html: `<div class="win-mini__glass">
             <span class="win-mini__sky"></span><span class="win-mini__hill"></span><span class="win-mini__cloud"></span>
             <span class="win-mini__blind"></span>
           </div>
           <span class="obj__tag mono">03 · lab</span>`,
  },
];

export function renderObjects(stage) {
  const small = window.matchMedia('(max-width: 700px)').matches;
  const list = OBJECTS.filter((o) => !(small && o.mobile === false));
  stage.insertAdjacentHTML(
    'beforeend',
    list
      .map((o) => {
        const [x, y] = small && o.m ? o.m : [o.x, o.y];
        const opens = o.action?.startsWith('panel:');
        const label = opens ? `Open ${o.action.slice(6)}` : o.action === 'berry' ? 'Titi, a model still in training. Tap to talk to her.' : '';
        return `<div class="obj obj--${o.id}" data-obj="${o.id}" style="left:${x}%;top:${y}%"
                   ${label ? `role="button" tabindex="0" aria-label="${label}"` : 'aria-hidden="true"'}>${o.html}</div>`;
      })
      .join('')
  );
  return list.map((o) => ({ ...o, el: stage.querySelector(`[data-obj="${o.id}"]`) }));
}
