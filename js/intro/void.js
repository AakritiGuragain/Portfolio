/**
 * The void: a canvas "latent space". Drifting points, loosely wired into a graph,
 * that converge into the hero title, letter for letter, at the exact position
 * the real <h1> sits. The page title then fades in underneath and the points let go.
 *
 * All motion is driven by `state`, which the GSAP timeline tweens:
 *   alpha   0→1  overall visibility
 *   form    0→1  drift → letters (per-particle staggered)
 *   lines   0→1  strength of the dust graph
 *   release 0→1  letters dissolve, dust flies outward
 */

const BONE = '#7d2a4d'; // berry dust on cream
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// canvas only accepts keyword widths
function toCanvasStretch(v) {
  const pct = parseFloat(v);
  if (isNaN(pct)) return v;
  const map = [[50, 'ultra-condensed'], [62.5, 'extra-condensed'], [75, 'condensed'], [87.5, 'semi-condensed'], [100, 'normal']];
  return map.reduce((best, m) => (Math.abs(m[0] - pct) < Math.abs(best[0] - pct) ? m : best))[1];
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createVoid(canvas, { small = false } = {}) {
  const ctx = canvas.getContext('2d');
  const state = { alpha: 0, form: 0, lines: 1, release: 0 };
  const MAX_TEXT = small ? 1200 : 2600;
  const DUST_N = small ? 220 : 460;

  let W = 0, H = 0;
  let particles = [], dustNodes = [], textNodes = [];
  let els = [];
  let textScale = 1;    // particle size + link reach follow the title's font size
  const ptr = { x: -9999, y: -9999 };

  const onMove = (e) => {
    const p = e.touches ? e.touches[0] : e;
    ptr.x = p.clientX;
    ptr.y = p.clientY;
  };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('touchmove', onMove, { passive: true });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Rasterise each element's text offscreen and collect filled pixels as targets. */
  function sampleTargets() {
    const pts = [];
    const off = document.createElement('canvas');
    const o = off.getContext('2d', { willReadFrequently: true });

    if (els[0]) textScale = Math.min(1, Math.max(0.45, parseFloat(getComputedStyle(els[0]).fontSize) / 150));
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      const padX = fs * 0.4, padY = fs * 0.3;
      const w = Math.ceil(r.width + padX * 2);
      const h = Math.ceil(r.height + padY * 2);
      off.width = w;
      off.height = h;

      o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      o.textBaseline = 'alphabetic';
      if ('fontKerning' in o) o.fontKerning = 'none';   // the title is split into letters, so no kerning there either
      if ('fontStretch' in o && cs.fontStretch) o.fontStretch = toCanvasStretch(cs.fontStretch);
      o.fillStyle = '#fff';
      let text = el.textContent;
      if (cs.textTransform === 'uppercase') text = text.toUpperCase();
      else if (cs.textTransform === 'lowercase') text = text.toLowerCase();
      const m = o.measureText(text);
      const ascent = m.fontBoundingBoxAscent ?? fs * 0.8;
      o.fillText(text, padX, padY + ascent);

      const data = o.getImageData(0, 0, w, h).data;
      const gap = Math.max(2, Math.round(fs / 40));
      for (let y = 0; y < h; y += gap) {
        for (let x = 0; x < w; x += gap) {
          if (data[(y * w + x) * 4 + 3] > 140) {
            pts.push({ x: r.left - padX + x, y: r.top - padY + y, color: cs.color });
          }
        }
      }
    }
    return shuffle(pts).slice(0, MAX_TEXT);
  }

  function make(t) {
    const a = Math.random() * Math.PI * 2;
    return {
      hx: Math.random() * W,
      hy: Math.random() * H,
      amp: 4 + Math.random() * 30,
      sp: 0.15 + Math.random() * 0.5,
      ph: Math.random() * Math.PI * 2,
      tx: t ? t.x : null,
      ty: t ? t.y : null,
      col: t ? t.color : BONE,
      d: Math.random() * 0.45,                       // formation delay
      s: t ? (1.1 + Math.random() * 1.1) * Math.max(0.6, textScale) : 0.5 + Math.random() * 1.4,
      base: t ? 0.5 : 0.12 + Math.random() * 0.45,
      vx: Math.cos(a),
      vy: Math.sin(a),
      x: 0, y: 0, a: 0,
    };
  }

  function build() {
    const targets = sampleTargets();
    particles = targets.map(make);
    for (let i = 0; i < DUST_N; i++) particles.push(make(null));

    const text = particles.filter((p) => p.tx !== null);
    const step = Math.max(1, Math.floor(text.length / 170));
    textNodes = text.filter((_, i) => i % step === 0).slice(0, 170);
    dustNodes = particles.filter((p) => p.tx === null).slice(0, small ? 45 : 90);
  }

  function links(nodes, max, alpha) {
    if (alpha <= 0.004) return;
    const max2 = max * max;
    ctx.strokeStyle = BONE;
    ctx.lineWidth = 0.6;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < max2) {
          ctx.globalAlpha = (1 - Math.sqrt(d2) / max) * alpha;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
  }

  function tick(time) {
    ctx.clearRect(0, 0, W, H);
    if (state.alpha <= 0.001 || !particles.length) return;
    const { form, release } = state;
    const fly = release * release * Math.max(W, H) * 0.7;

    for (const p of particles) {
      let x = p.hx + Math.sin(time * p.sp + p.ph) * p.amp;
      let y = p.hy + Math.cos(time * p.sp * 0.8 + p.ph * 1.7) * p.amp;
      let a = p.base;

      if (p.tx !== null) {
        const k = ease(clamp((form - p.d) / 0.55, 0, 1));
        const jx = p.tx + Math.sin(time * 2.1 + p.ph) * 0.6;
        const jy = p.ty + Math.cos(time * 1.7 + p.ph) * 0.6;
        x += (jx - x) * k;
        y += (jy - y) * k;
        a = (p.base + (1 - p.base) * k) * (1 - release);
      } else {
        x += p.vx * fly;
        y += p.vy * fly;
        a *= (1 - form * 0.35) * (1 - release);
      }

      // the pointer pushes points away: the void notices you
      const dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < 6400) {
        const d = Math.sqrt(d2) || 1;
        const push = (1 - d / 80) * 16;
        x += (dx / d) * push;
        y += (dy / d) * push;
      }

      p.x = x; p.y = y; p.a = a;
    }

    links(dustNodes, 150, 0.2 * state.lines * (1 - release) * state.alpha);
    links(textNodes, 46 * textScale, (0.12 + 0.1 * textScale) * form * (1 - release) * state.alpha);

    for (const p of particles) {
      if (p.a <= 0.01) continue;
      ctx.globalAlpha = p.a * state.alpha;
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }

  window.gsap.ticker.add(tick);

  return {
    state,
    /** Point the void at the elements whose text it should become. */
    prepare(elements) {
      els = elements;
      resize();
      build();
    },
    refresh() {
      resize();
      if (els.length) build();
    },
    destroy() {
      window.gsap.ticker.remove(tick);
      removeEventListener('pointermove', onMove);
      removeEventListener('touchmove', onMove);
      ctx.clearRect(0, 0, W, H);
    },
  };
}
