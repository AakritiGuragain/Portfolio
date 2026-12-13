/**
 * Titi (called berry in the code): a sleepy doodle girl with a flower sprout, blush cheeks,
 * lashes, and big sparkly eyes whose irises are tiny neural nets.
 * You wake her by pressing and holding; then the camera dives into her eye.
 *
 * Drawn as inline SVG in a 1000×1000 world. The camera is the <svg> viewBox.
 * Everything sits in a fixed 1000-unit world, so the camera can zoom right into one pupil.
 */

export const VIEW = {
  full: '100 0 800 1040',        // the whole character (+ room for a tall flower and the caption)
  pupil: '384 499.6 2 0.8',          // inside the left pupil (its centre glows cream)
};

const EYES = {
  L: { id: 'L', cx: 385, cy: 500, hw: 80, up: 62, down: 54, ir: 36, pr: 7, spin: 8, seed: 7, side: -1 },
  R: { id: 'R', cx: 615, cy: 500, hw: 80, up: 62, down: 54, ir: 36, pr: 7, spin: -8, seed: 19, side: 1 },
  // the third one opens in her hair. it was always there.
  T: { id: 'T', cx: 500, cy: 268, hw: 40, up: 30, down: 30, ir: 23, pr: 5, spin: 20, seed: 31, side: 1, rot: 90 },
};
const MOUTH = { cx: 500, cy: 632, hw: 40 };

const lerp = (a, b, t) => a + (b - a) * t;
const f = (n) => Math.round(n * 100) / 100;
function rng(seed) {
  let s = seed % 2147483647 || 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/* point on a quadratic curve */
const quad = (p0, c, p2, t) => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p2[1],
];

/* o = 0: asleep (a soft ⌣ with lashes hanging down) · o = 1: wide open */
function eyeShape(e, o) {
  const { cx, cy, hw, up, down, side } = e;
  const uy = lerp(cy + 24, cy - up * 2, o);
  const ly = lerp(cy + 24, cy + down * 2, o);
  const L = [cx - hw, cy], R = [cx + hw, cy];
  // two lashes flicking out at the outer corner
  const lashes = [0.1, 0.22].map((t, i) => {
    const tt = side < 0 ? t : 1 - t;
    const [x, y] = quad(L, [cx, uy], R, tt);
    const len = 15 - i * 3;
    return `M${f(x)},${f(y)} l${f(side * len * 0.75)},${f(lerp(len * 0.8, -len, o))}`;
  }).join(' ');
  return {
    upper: `M${L} Q${cx},${f(uy)} ${R}`,
    lower: `M${L} Q${cx},${f(ly)} ${R}`,
    clip: `M${L} Q${cx},${f(uy)} ${R} Q${cx},${f(ly)} ${L} Z`,
    lashes,
  };
}

/* o = 0: tiny sleepy smile · o = 1: big open happy smile */
function mouthShape({ cx, cy, hw }, o) {
  const w = lerp(hw * 0.6, hw * 2.2, o);              // opens far too wide
  const L = `${f(cx - w)},${f(cy - o * 14)}`, R = `${f(cx + w)},${f(cy - o * 14)}`;
  const u = lerp(cy + 10, cy + 6, o);
  const l = lerp(cy + 10, cy + 70, o);
  return {
    upper: `M${L} Q${cx},${f(u)} ${R}`,
    lower: `M${L} Q${cx},${f(l)} ${R}`,
    clip: `M${L} Q${cx},${f(u)} ${R} Q${cx},${f(l)} ${L} Z`,
  };
}

function irisNet({ cx, cy, ir, seed }) {
  const rand = rng(seed);
  const radii = [0.5, 0.7, 0.9].map((k) => k * ir);
  const counts = [8, 12, 18];
  const rings = radii.map((r, i) => {
    const off = rand() * Math.PI * 2;
    return Array.from({ length: counts[i] }, (_, j) => {
      const a = off + (j / counts[i]) * Math.PI * 2;
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });
  });
  let links = '';
  for (let i = 0; i < rings.length - 1; i++) {
    for (const n of rings[i]) {
      const near = [...rings[i + 1]].sort((a, b) => (a.x - n.x) ** 2 + (a.y - n.y) ** 2 - ((b.x - n.x) ** 2 + (b.y - n.y) ** 2)).slice(0, 2);
      for (const m of near) links += `<line class="iris__link" x1="${f(n.x)}" y1="${f(n.y)}" x2="${f(m.x)}" y2="${f(m.y)}"/>`;
    }
  }
  const dots = rings.flat().map((n) =>
    `<circle cx="${f(n.x)}" cy="${f(n.y)}" r="${f(ir * (0.03 + rand() * 0.03))}" fill="${rand() < 0.3 ? 'var(--pink)' : 'var(--paper)'}"/>`
  ).join('');
  return links + dots;
}

function eyeMarkup(e) {
  const s = eyeShape(e, 0);
  return `
  <g class="eye" id="eye-${e.id}"${e.rot ? ` transform="rotate(${e.rot} ${e.cx} ${e.cy})"` : ''}>
    <clipPath id="clip-${e.id}"><path class="eye__clip" d="${s.clip}"/></clipPath>
    <g clip-path="url(#clip-${e.id})">
      <rect x="${e.cx - e.hw}" y="${e.cy - 100}" width="${e.hw * 2}" height="200" fill="#fff"/>
      <g class="eye__iris">
        <circle cx="${e.cx}" cy="${e.cy}" r="${e.ir}" fill="#17121c"/>
        <g class="eye__net">${irisNet(e)}</g>
        <circle class="eye__pupil" cx="${e.cx}" cy="${e.cy}" r="${e.pr}" fill="url(#pupil)"/>
        <circle cx="${e.cx - e.ir * 0.42}" cy="${e.cy - e.ir * 0.42}" r="${f(e.ir * 0.07)}" fill="#fff" opacity="0.8"/>
      </g>
    </g>
    <g class="ink" filter="url(#ink)">
      <path class="eye__upper w-lid" d="${s.upper}"/>
      <path class="eye__lower w-thin" d="${s.lower}" style="opacity:0"/>
      <path class="eye__lashes w-lid" d="${s.lashes}"/>
    </g>
  </g>`;
}

function sparkle(x, y, r) {
  const k = r * 0.28;
  return `<path class="sparkle" style="transform-origin:${x}px ${y}px" d="M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r}Z"/>`;
}

function bracket(x, y, w, h, l = 12) {
  return `M${x},${y + l} V${y} H${x + l} M${x + w - l},${y} H${x + w} V${y + l}
          M${x + w},${y + h - l} V${y + h} H${x + w - l} M${x + l},${y + h} H${x} V${y + h - l}`;
}
const BOXES = [
  { x: 295, y: 425, w: 180, h: 150, label: 'eye_L  p=0.97' },
  { x: 525, y: 425, w: 180, h: 150, label: 'eye_R  p=0.96' },
  { x: 400, y: 590, w: 200, h: 120, label: 'smile?  p=0.31' },
  { x: 455, y: 222, w: 90, h: 92, label: 'eye_3  p=0.41' },
];

const DEFS = `
  <defs>
    <filter id="ink" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">
      <feTurbulence id="ink-noise" type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="1" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.6" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <radialGradient id="pupil" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fbf1e4"/>
      <stop offset="0.16" stop-color="#fbf1e4"/>
      <stop offset="0.34" stop-color="#4a1530"/>
      <stop offset="1" stop-color="#4a1530"/>
    </radialGradient>
    <linearGradient id="hair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2f2a3a"/>
      <stop offset="1" stop-color="#14111a"/>
    </linearGradient>
    <radialGradient id="cheek" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#f5b9c8" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#f5b9c8" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

/* ── the flower on her head grows a little every visit ──
   1 bud · 2 it blooms (and it has an eye) · 3 taller + a leaf · 4 a second flower · 5 a third */
function bloom(cx, cy, r, { eye = false } = {}) {
  const petals = [0, 72, 144, 216, 288]
    .map((a) => `<ellipse class="petal" cx="${cx}" cy="${cy - r * 0.75}" rx="${f(r * 0.62)}" ry="${r}" transform="rotate(${a} ${cx} ${cy})"/>`)
    .join('');
  const middle = eye
    ? `<g class="flower-eye"><circle cx="${cx}" cy="${cy}" r="${f(r * 0.62)}" fill="#fff" stroke="var(--berry)" stroke-width="2"/>
         <circle class="flower-eye__pupil" cx="${cx}" cy="${cy}" r="${f(r * 0.3)}" fill="var(--berry)"/></g>`
    : `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.53)}" fill="var(--cream)" stroke="var(--berry)" stroke-width="2"/>`;
  return petals + middle;
}

function sproutMarkup(stage) {
  const h = 62 + Math.min(stage - 1, 4) * 10;          // stem height grows
  const top = 186 - h;
  const leaves = [
    `<path class="leaf" d="M502,162 C478,148 462,154 456,164 C472,172 490,170 502,162Z"/>`,
    `<path class="leaf" d="M503,148 C522,130 540,132 548,140 C534,152 516,154 503,148Z"/>`,
  ];
  if (stage >= 3) leaves.push(`<path class="leaf" d="M502,${top + 34} C480,${top + 18} 466,${top + 22} 460,${top + 32} C476,${top + 40} 492,${top + 40} 502,${top + 34}Z"/>`);
  const branches = [];
  const extra = [];
  if (stage >= 4) {
    branches.push(`<path class="w-thin" d="M501,152 Q470,136 458,112"/>`);
    extra.push(bloom(458, 106, 11));
  }
  if (stage >= 5) {
    branches.push(`<path class="w-thin" d="M503,140 Q538,124 552,98"/>`);
    extra.push(bloom(552, 92, 12));
  }
  const head = stage === 1
    ? `<path class="bud" d="M504,${top + 4} C494,${top - 6} 496,${top - 24} 504,${top - 30} C512,${top - 24} 514,${top - 6} 504,${top + 4}Z"/>`
    : bloom(504, top - 8, stage >= 2 ? 19 : 16, { eye: stage >= 2 });
  return `
    <g class="ink" filter="url(#ink)">
      <path class="w-lid" d="M500,186 C498,${186 - h * 0.35} 506,${186 - h * 0.65} 504,${top}"/>
      ${branches.join('')}
      ${leaves.join('')}
    </g>
    ${extra.join('')}
    ${head}`;
}

export function createFace(svg, { visits = 1 } = {}) {
  const stage = Math.max(1, visits);
  const cheeks = [[300, 598], [700, 598]];
  svg.innerHTML = `
    ${DEFS}
    <g id="world">
      <g class="character">
        <!-- sprout: kriti = creation, a little thing growing -->
        <g class="sprout">${sproutMarkup(stage)}</g>

        <circle class="skin" cx="500" cy="520" r="290"/>
        <path class="hair" d="M196,620 C180,300 340,180 500,180 C660,180 820,300 804,620 C790,642 770,632 768,600 C772,470 735,390 690,360 Q640,400 590,372 Q545,404 500,370 Q455,404 410,372 Q360,400 310,360 C265,390 228,470 232,600 C230,632 210,642 196,620 Z"/>
        <path class="hair__shine" d="M352,240 Q405,210 470,204"/>
        <path class="hair__shine hair__shine--small" d="M302,300 Q318,276 336,262"/>
        <g class="ink" filter="url(#ink)">
          <path class="head w-lid" d="M221.3,600 A290,290 0 0 0 778.7,600"/>
          <path class="nose w-thin" d="M492,566 q8,9 16,0"/>
        </g>

        <g class="bags">
          ${[EYES.L, EYES.R].map((e) => `<path d="M${e.cx - 62},${e.cy + 38} Q${e.cx},${e.cy + 92} ${e.cx + 62},${e.cy + 38} Q${e.cx},${e.cy + 70} ${e.cx - 62},${e.cy + 38}Z"/>`).join('')}
        </g>
        <g class="tears">
          ${[[EYES.L, -14], [EYES.R, 18]].map(([e, dx], i) => `
            <path class="tear" pathLength="1" d="M${e.cx + dx},${e.cy + 50} C${e.cx + dx + 2},${e.cy + 90} ${e.cx + dx - 4},${e.cy + 130} ${e.cx + dx + 1},${e.cy + (i ? 205 : 170)}"/>
            <circle class="tear__drop" cx="${e.cx + dx + 1}" cy="${e.cy + (i ? 211 : 176)}" r="7"/>`).join('')}
        </g>
        <g class="blush">
          ${cheeks.map(([x, y]) => `
            <ellipse cx="${x}" cy="${y}" rx="58" ry="30" fill="url(#cheek)"/>
            <path class="hatch" d="M${x - 22},${y + 8} l10,-16 M${x - 4},${y + 8} l10,-16 M${x + 14},${y + 8} l10,-16"/>`).join('')}
        </g>
        <g class="freckles">
          ${cheeks.map(([x, y]) => `<circle cx="${x - 10}" cy="${y - 34}" r="2.6"/><circle cx="${x + 8}" cy="${y - 40}" r="2.2"/><circle cx="${x + 22}" cy="${y - 30}" r="2.4"/>`).join('')}
        </g>

        ${eyeMarkup(EYES.L)}
        ${eyeMarkup(EYES.R)}
        ${eyeMarkup(EYES.T)}

        <g class="mouth" id="mouth">
          <clipPath id="clip-M"><path class="mouth__clip" d="${mouthShape(MOUTH, 0).clip}"/></clipPath>
          <g clip-path="url(#clip-M)">
            <rect x="380" y="600" width="240" height="120" fill="var(--berry-deep)"/>
            <path class="teeth" d="M396,612 ${Array.from({ length: 16 }, (_, i) => `L${403 + i * 13},${i % 2 ? 636 : 640} L${409.5 + i * 13},614`).join(' ')} L604,612 Z"/>
            <ellipse cx="500" cy="684" rx="26" ry="9" fill="var(--pink-deep)"/>
          </g>
          <g class="ink" filter="url(#ink)">
            <path class="mouth__upper w-lid" d="${mouthShape(MOUTH, 0).upper}"/>
            <path class="mouth__lower w-lid" d="${mouthShape(MOUTH, 0).lower}"/>
            <!-- asleep, her mouth is stitched shut -->
            <path class="mouth__stitches w-thin" d="${[-18, -6, 6, 18].map((x) => `M${500 + x},${MOUTH.cy - 2} l2,16`).join(' ')}"/>
          </g>
        </g>
      </g>

      <g class="zzz">
        <text x="792" y="400" style="--d:0s">z</text>
        <text x="816" y="350" style="--d:0.6s">z</text>
        <text x="842" y="290" style="--d:1.2s">Z</text>
      </g>

      <g class="sparkles">
        ${sparkle(170, 330, 26)}${sparkle(860, 470, 18)}${sparkle(190, 740, 16)}${sparkle(820, 720, 26)}${sparkle(360, 120, 14)}${sparkle(650, 110, 20)}
      </g>

      <g class="sneeze"></g>
      <text class="achoo" x="640" y="760" style="opacity:0">ACHOO!</text>

      <g class="bubble" style="opacity:0">
        <path d="M712,232 h${visits > 1 ? 150 : 112} a24,24 0 0 1 24,24 v24 a24,24 0 0 1 -24,24 h-${visits > 1 ? 114 : 76} l-38,28 l8,-28 h-6 a24,24 0 0 1 -24,-24 v-24 a24,24 0 0 1 24,-24z"/>
        <text x="${visits > 1 ? 787 : 768}" y="281">${visits > 1 ? 'i remember you.' : 'i see you.'}</text>
      </g>

      <g class="boxes">
        ${BOXES.map((b) => `<g class="box" style="opacity:0"><path d="${bracket(b.x, b.y, b.w, b.h)}"/><text x="${b.x}" y="${b.y - 7}">${b.label}</text></g>`).join('')}
      </g>
    </g>`;

  const bindEye = (cfg) => {
    const root = svg.querySelector(`#eye-${cfg.id}`);
    const q = (s) => root.querySelector(s);
    const clip = q('.eye__clip'), upper = q('.eye__upper'), lower = q('.eye__lower'), lashes = q('.eye__lashes');
    let o = 0;
    const render = () => {
      const s = eyeShape(cfg, o);
      clip.setAttribute('d', s.clip);
      upper.setAttribute('d', s.upper);
      lower.setAttribute('d', s.lower);
      lashes.setAttribute('d', s.lashes);
      lower.style.opacity = f(o * 0.35);
    };
    return {
      cfg, root,
      iris: q('.eye__iris'),
      net: q('.eye__net'),
      pupil: q('.eye__pupil'),
      get open() { return o; },
      set open(v) { o = v; render(); },
    };
  };
  const eyes = { L: bindEye(EYES.L), R: bindEye(EYES.R), T: bindEye(EYES.T) };

  const mouthEl = svg.querySelector('#mouth');
  const mClip = mouthEl.querySelector('.mouth__clip');
  const mUp = mouthEl.querySelector('.mouth__upper');
  const mLo = mouthEl.querySelector('.mouth__lower');
  const stitches = mouthEl.querySelector('.mouth__stitches');
  let mo = 0;
  const mouth = {
    get open() { return mo; },
    set open(v) {
      mo = v;
      const s = mouthShape(MOUTH, v);
      mClip.setAttribute('d', s.clip);
      mUp.setAttribute('d', s.upper);
      mLo.setAttribute('d', s.lower);
      stitches.style.opacity = f(Math.max(0, 1 - v * 4));
    },
  };

  /* gaze: follows the pointer, can be overridden (w → 1 forces x, y) */
  const look = { x: 0, y: 0, w: 1 };
  const ptr = { x: 0, y: 0 };
  const cur = { x: 0, y: 0 };
  const onMove = (e) => {
    const p = e.touches ? e.touches[0] : e;
    ptr.x = (p.clientX / innerWidth) * 2 - 1;
    ptr.y = (p.clientY / innerHeight) * 2 - 1;
  };
  addEventListener('pointermove', onMove, { passive: true });

  const noise = svg.querySelector('#ink-noise');
  let inkOn = true, frame = 0;
  const tick = (time) => {
    frame++;
    if (inkOn && frame % 8 === 0) noise.setAttribute('seed', String((frame / 8) % 4 | 0));
    const tx = lerp(ptr.x, look.x, look.w), ty = lerp(ptr.y, look.y, look.w);
    cur.x += (tx - cur.x) * 0.12;
    cur.y += (ty - cur.y) * 0.12;
    for (const e of Object.values(eyes)) {
      const { cfg } = e;
      e.iris.setAttribute('transform', `translate(${f(cur.x * cfg.hw * 0.3)} ${f(cur.y * cfg.up * 0.3)})`);
      e.net.setAttribute('transform', `rotate(${f(time * cfg.spin)} ${cfg.cx} ${cfg.cy})`);
    }
  };
  window.gsap.ticker.add(tick);

  // idle life: breathing + swaying sprout
  const gsap = window.gsap;
  const breathe = gsap.to(svg.querySelector('.character'), { scale: 1.012, svgOrigin: '500 600', duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  const sway = gsap.fromTo(svg.querySelector('.sprout'), { rotation: -7 }, { rotation: 7, svgOrigin: '500 186', duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  const nose = svg.querySelector('.nose');
  const world = svg.querySelector('#world');
  const sneezeLayer = svg.querySelector('.sneeze');
  const BITS = ['var(--pink)', 'var(--pink-deep)', 'var(--sage)', 'var(--paper)', '#f7cbd8'];

  return {
    svg, eyes, mouth, look, stage,
    sprout: svg.querySelector('.sprout'),
    achoo: svg.querySelector('.achoo'),
    world,
    /** ACHOO: a burst of sparkles out of her nose. */
    sneeze() {
      const n = 34;
      for (let i = 0; i < n; i++) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const r = 5 + Math.random() * 11;
        g.innerHTML = Math.random() < 0.6
          ? sparkle(0, 0, f(r)).replace('class="sparkle"', `class="sneeze__bit" fill="${BITS[i % BITS.length]}"`)
          : `<circle class="sneeze__bit" r="${f(r * 0.45)}" fill="${BITS[i % BITS.length]}"/>`;
        sneezeLayer.appendChild(g);
        const a = Math.PI * (0.05 + Math.random() * 0.9);          // mostly downward / outward
        const d = 180 + Math.random() * 380;
        gsap.fromTo(g, { x: 500, y: 575, scale: 0.2, rotation: 0, opacity: 1 }, {
          x: 500 + Math.cos(a) * d * (Math.random() < 0.5 ? -1 : 1) * 1.2,
          y: 575 + Math.sin(a) * d * 0.8 - 60,
          scale: 1 + Math.random(),
          rotation: (Math.random() - 0.5) * 540,
          duration: 0.9 + Math.random() * 0.7,
          ease: 'expo.out',
          onComplete: () => gsap.to(g, { opacity: 0, scale: 0, duration: 0.4, delay: Math.random() * 0.5, onComplete: () => g.remove() }),
        });
      }
    },
    blush: svg.querySelector('.blush'),
    zzz: svg.querySelector('.zzz'),
    sparkles: [...svg.querySelectorAll('.sparkle')],
    bubble: svg.querySelector('.bubble'),
    boxes: [...svg.querySelectorAll('.box')],
    tears: [...svg.querySelectorAll('.tear')],
    drops: [...svg.querySelectorAll('.tear__drop')],
    /** While the visitor holds: eyes flutter open a little, cheeks warm up. */
    peek(p, holding) {
      const flutter = holding ? Math.sin(performance.now() / 55) * 0.04 * p : 0;
      eyes.L.open = Math.max(0, p * 0.42 + flutter);
      eyes.R.open = Math.max(0.2, p * 0.42 + flutter);      // this one was never really asleep
      this.zzz.style.opacity = f(1 - p);
      look.w = 0;                                          // …and it follows your cursor
      // the tickle: her nose twitches harder the longer you hold
      const t = holding && p > 0.25 ? (p - 0.25) * 6 : 0;
      nose.setAttribute('transform', t ? `translate(${f((Math.random() - 0.5) * t)} ${f(-Math.random() * t)})` : '');
    },
    /** a short glitch: she skips like a broken video frame */
    glitch(ms = 260) {
      svg.classList.add('is-glitch');
      setTimeout(() => svg.classList.remove('is-glitch'), ms);
    },
    setInk(on) {
      inkOn = on;
      svg.querySelectorAll('.ink').forEach((g) => (on ? g.setAttribute('filter', 'url(#ink)') : g.removeAttribute('filter')));
    },
    stopIdle() { breathe.kill(); gsap.set(svg.querySelector('.character'), { scale: 1, svgOrigin: '500 600' }); },
    destroy() {
      gsap.ticker.remove(tick);
      removeEventListener('pointermove', onMove);
      breathe.kill(); sway.kill();
    },
  };
}
