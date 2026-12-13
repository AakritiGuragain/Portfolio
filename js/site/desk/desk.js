/**
 * The desk: a tiny top-down physics toy.
 *
 * Every body keeps its layout position ("home") and is moved only by a transform
 * offset (x, y, rot, scale). That keeps the DOM accessible and lets the intro's
 * particles land exactly on the letters before anything has moved.
 *
 * - drag anything; release while moving to throw it
 * - bodies slide with friction, spin, bounce off the desk edges
 * - a moving body that hits another passes its momentum on
 * - a quick tap (no drag) triggers the object's action
 */
import { renderObjects } from './objects.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createDesk(desk, { onOpen, onEvent } = {}) {
  const gsap = window.gsap;
  const stage = desk.querySelector('.desk__stage');
  const bodies = [];
  let z = 10;
  let W = 0, H = 0;
  const pointer = { x: -1, y: -1, moved: false };

  /* ── bodies ── */
  function addBody(el, { id, rot = 0, feel = {}, action, letter = false } = {}) {
    const b = {
      id, el, action, letter,
      base: rot,
      x: 0, y: 0, rot: 0, s: 1, o: letter ? 1 : 0,
      vx: 0, vy: 0, vr: 0,
      rest: feel.rest ?? 0.5,
      fr: feel.fr ?? 0.9,
      mass: feel.mass ?? 1,
      hx: 0, hy: 0, w: 0, h: 0, r: 0,
      held: false, locked: false,
    };
    bodies.push(b);
    bindDrag(b);
    return b;
  }

  // split the title into draggable letters (the word spans keep their text for the particles)
  desk.querySelectorAll('#hero-title [data-particle]').forEach((word) => {
    word.innerHTML = [...word.textContent].map((c) => `<span class="ch">${c}</span>`).join('');
    word.querySelectorAll('.ch').forEach((ch) =>
      addBody(ch, { letter: true, action: 'hop', feel: { rest: 0.55, fr: 0.9, mass: 0.8 } })
    );
  });

  for (const o of renderObjects(stage)) addBody(o.el, o);

  function measure() {
    const d = desk.getBoundingClientRect();
    W = d.width;
    H = d.height;
    for (const b of bodies) {
      const t = b.el.style.transform;
      b.el.style.transform = 'none';
      const r = b.el.getBoundingClientRect();
      b.el.style.transform = t;
      b.w = r.width;
      b.h = r.height;
      b.hx = r.left - d.left + r.width / 2;
      b.hy = r.top - d.top + r.height / 2;
      b.r = Math.min(r.width, r.height) * 0.5;
    }
  }

  function render(b) {
    b.el.style.transform =
      `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${(b.base + b.rot).toFixed(2)}deg)` +
      (b.s !== 1 ? ` scale(${b.s.toFixed(3)})` : '');
    if (!b.letter) b.el.style.opacity = b.o;
  }

  /* ── drag & throw ── */
  function bindDrag(b) {
    const el = b.el;
    let d = null;

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || b.locked) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      d = { px: e.clientX, py: e.clientY, ox: b.x, oy: b.y, t: performance.now(), lx: e.clientX, ly: e.clientY, lt: performance.now(), moved: 0 };
      b.held = true;
      b.vx = b.vy = b.vr = 0;
      el.style.zIndex = ++z;
      el.classList.add('is-held');
      onEvent?.('grab', b);
    });

    el.addEventListener('pointermove', (e) => {
      if (!d) return;
      const now = performance.now();
      b.x = d.ox + (e.clientX - d.px);
      b.y = d.oy + (e.clientY - d.py);
      const dt = Math.max(8, now - d.lt);
      // velocity in px per 60fps frame, smoothed
      b.vx = b.vx * 0.4 + ((e.clientX - d.lx) / dt) * 16.7 * 0.6;
      b.vy = b.vy * 0.4 + ((e.clientY - d.ly) / dt) * 16.7 * 0.6;
      d.lx = e.clientX; d.ly = e.clientY; d.lt = now;
      d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.px, e.clientY - d.py));
      keepInside(b, false);
    });

    const release = (e) => {
      if (!d) return;
      const tap = d.moved < 6 && performance.now() - d.t < 450;
      if (performance.now() - d.lt > 90) { b.vx = 0; b.vy = 0; }   // held still before letting go: no throw
      b.vr = clamp(b.vx * 0.6 - b.vy * 0.2, -25, 25);
      b.held = false;
      el.classList.remove('is-held');
      d = null;
      if (tap && e.type === 'pointerup') act(b);
      else if (Math.hypot(b.vx, b.vy) > 6) onEvent?.('throw', b);
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(b); }
    });
  }

  /* ── actions ── */
  function act(b) {
    const a = b.action;
    onEvent?.('tap', b);
    if (a?.startsWith('panel:')) {
      gsap.fromTo(b, { s: 1 }, { s: 1.12, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' });
      setTimeout(() => onOpen?.(a.slice(6), b.el), 160);
    } else {
      // letters hop; everything else wiggles
      gsap.timeline()
        .to(b, { s: 1.25, duration: 0.12, ease: 'power2.out' })
        .to(b, { s: 1, duration: 0.5, ease: 'elastic.out(1.2, 0.35)' });
      b.vr += (Math.random() - 0.5) * 30;
    }
  }

  /* ── simulation ── */
  function keepInside(b, bounce = true) {
    const m = b.r * 0.9;
    const cx = b.hx + b.x, cy = b.hy + b.y;
    if (cx < m) { b.x = m - b.hx; if (bounce) { b.vx = Math.abs(b.vx) * b.rest; b.vr += b.vy * 0.3; } }
    if (cx > W - m) { b.x = W - m - b.hx; if (bounce) { b.vx = -Math.abs(b.vx) * b.rest; b.vr -= b.vy * 0.3; } }
    if (cy < m) { b.y = m - b.hy; if (bounce) { b.vy = Math.abs(b.vy) * b.rest; b.vr -= b.vx * 0.3; } }
    if (cy > H - m) { b.y = H - m - b.hy; if (bounce) { b.vy = -Math.abs(b.vy) * b.rest; b.vr += b.vx * 0.3; } }
  }

  function collide() {
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const c = bodies[j];
        const sa = Math.abs(a.vx) + Math.abs(a.vy), sc = Math.abs(c.vx) + Math.abs(c.vy);
        if (sa + sc < 1.5) continue;                  // things at rest may overlap, like a real desk
        const dx = c.hx + c.x - (a.hx + a.x);
        const dy = c.hy + c.y - (a.hy + a.y);
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > a.r + c.r) continue;
        const nx = dx / dist, ny = dy / dist;
        const rel = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
        if (rel <= 0) continue;                       // already separating
        const e = Math.min(a.rest, c.rest) + 0.2;
        const imp = ((1 + e) * rel) / (1 / a.mass + 1 / c.mass);
        if (!a.held) { a.vx -= (imp / a.mass) * nx; a.vy -= (imp / a.mass) * ny; a.vr -= imp * 0.4; }
        if (!c.held) { c.vx += (imp / c.mass) * nx; c.vy += (imp / c.mass) * ny; c.vr += imp * 0.4; }
      }
    }
  }

  function lookAt() {
    if (!pointer.moved) return;
    desk.querySelectorAll('[data-look]').forEach((p) => {
      const r = p.parentElement.getBoundingClientRect();
      const dx = pointer.x - (r.left + r.width / 2);
      const dy = pointer.y - (r.top + r.height / 2);
      const k = parseFloat(p.dataset.look);
      const len = Math.hypot(dx, dy) || 1;
      const m = Math.min(1, len / 300) * k;
      p.style.transform = `translate(${((dx / len) * m).toFixed(2)}px, ${((dy / len) * m).toFixed(2)}px)`;
    });
  }

  const tick = (time, dtMs) => {
    const f = Math.min(3, dtMs / 16.7);
    for (const b of bodies) {
      if (b.held) {
        b.rot += (clamp(b.vx * 1.4, -28, 28) - b.rot) * 0.2;   // swings as you drag it
        b.vx *= 0.85; b.vy *= 0.85;
      } else if (!b.locked) {
        b.x += b.vx * f;
        b.y += b.vy * f;
        b.rot += b.vr * f * 0.5;
        const damp = Math.pow(b.fr, f);
        b.vx *= damp; b.vy *= damp;
        b.vr *= Math.pow(0.9, f);
        if (Math.abs(b.vx) < 0.02) b.vx = 0;
        if (Math.abs(b.vy) < 0.02) b.vy = 0;
        keepInside(b);
      }
      render(b);
    }
    collide();
    lookAt();
  };

  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true; }, { passive: true });
  addEventListener('resize', measure);
  measure();
  bodies.forEach(render);
  gsap.ticker.add(tick);

  /* ── public ── */
  const objects = () => bodies.filter((b) => !b.letter);

  return {
    measure,
    bodies: () => bodies,
    bodyById: (id) => bodies.find((b) => b.id === id),
    /** Put a new object on the desk (e.g. a pinned doodle) and toss it in. */
    addObject(html, { cls = '', x = 50, y = 45, rot = 0, feel } = {}) {
      stage.insertAdjacentHTML('beforeend', `<div class="obj ${cls}" style="left:${x}%;top:${y}%">${html}</div>`);
      const el = stage.lastElementChild;
      const b = addBody(el, { rot, feel: feel || { rest: 0.4, fr: 0.9 } });
      measure();
      el.style.zIndex = ++z;
      gsap.fromTo(b, { s: 2, o: 0 }, { s: 1, o: 1, duration: 0.6, ease: 'back.out(2)' });
      b.vr = (Math.random() - 0.5) * 20;
      return el;
    },
    objectFor(id) { return stage.querySelector(`[data-obj="${id}"]`); },
    /** Objects tumble onto the desk. */
    dropIn({ quick = false } = {}) {
      measure();
      const list = objects().sort(() => Math.random() - 0.5);
      list.forEach((b, i) => {
        b.rot = (Math.random() - 0.5) * 40;
        gsap.fromTo(b, { s: 2.2, o: 0 }, {
          s: 1, o: 1,
          duration: 0.7,
          delay: (quick ? 0.1 : 0.5) + i * 0.08,
          ease: 'back.out(2.2)',
          onComplete: () => { b.vr = (Math.random() - 0.5) * 6; },
        });
        gsap.to(b, { rot: 0, duration: 1.1, delay: (quick ? 0.1 : 0.5) + i * 0.08, ease: 'elastic.out(1, 0.5)' });
      });
    },
    /** Put everything back where it started. */
    tidy() {
      bodies.forEach((b, i) => {
        b.vx = b.vy = b.vr = 0;
        b.locked = true;
        gsap.to(b, {
          x: 0, y: 0, rot: 0, s: 1,
          duration: 0.9, delay: i * 0.015, ease: 'elastic.out(1, 0.65)',
          onComplete: () => { b.locked = false; },
        });
      });
    },
    /** Earthquake. */
    shake() {
      for (const b of bodies) {
        if (b.locked) continue;
        b.vx += (Math.random() - 0.5) * 50;
        b.vy += (Math.random() - 0.5) * 50;
        b.vr += (Math.random() - 0.5) * 40;
      }
      gsap.fromTo(desk, { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(3, 0.2)' });
    },
  };
}
