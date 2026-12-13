/**
 * A panel grows out of the desk object that opened it and shrinks back into it.
 * Each panel module exports { id, label, build(container, ctx) → optional cleanup }.
 */
let current = null;

export function openPanel(panel, origin, ctx = {}) {
  const gsap = window.gsap;
  if (current) closePanel(true);

  const back = document.createElement('div');
  back.className = 'panel-backdrop';
  const wrap = document.createElement('div');
  wrap.className = `panel panel--${panel.id}`;
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', panel.label);
  wrap.innerHTML = `<button type="button" class="panel__close hand" aria-label="Close">close ✕</button><div class="panel__body"></div>`;
  document.body.append(back, wrap);
  document.body.classList.add('has-panel');

  const cleanup = panel.build(wrap.querySelector('.panel__body'), ctx);

  // grow out of the object that was clicked
  const to = wrap.getBoundingClientRect();
  let from = { x: 0, y: 40, scale: 0.85 };
  if (origin) {
    const r = origin.getBoundingClientRect();
    from = {
      x: r.left + r.width / 2 - (to.left + to.width / 2),
      y: r.top + r.height / 2 - (to.top + to.height / 2),
      scale: Math.max(0.08, Math.min(r.width / to.width, r.height / to.height)),
    };
  }
  gsap.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 0.35 });
  gsap.fromTo(wrap, { ...from, rotation: -6, opacity: 0 }, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.65, ease: 'back.out(1.4)' });

  const onKey = (e) => { if (e.key === 'Escape') closePanel(); };
  back.addEventListener('click', () => closePanel());
  wrap.querySelector('.panel__close').addEventListener('click', () => closePanel());
  addEventListener('keydown', onKey);
  wrap.querySelector('.panel__close').focus({ preventScroll: true });

  current = { back, wrap, from, origin, cleanup, onKey, onClose: ctx.onClose };
}

export function closePanel(instant = false) {
  if (!current) return;
  const gsap = window.gsap;
  const { back, wrap, from, origin, cleanup, onKey, onClose } = current;
  current = null;
  removeEventListener('keydown', onKey);
  document.body.classList.remove('has-panel');
  const done = () => { back.remove(); wrap.remove(); if (typeof cleanup === 'function') cleanup(); onClose?.(); };
  if (instant) return done();
  gsap.to(back, { opacity: 0, duration: 0.3 });
  gsap.to(wrap, { ...from, rotation: 6, opacity: 0, duration: 0.4, ease: 'power3.in', onComplete: done });
  origin?.focus?.({ preventScroll: true });
}
