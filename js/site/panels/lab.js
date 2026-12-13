/** LAB: an airplane window. Each experiment is a destination you fly past. */
import { EXPERIMENTS } from '../content.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function scene(x) {
  return `
    <div class="sky" style="background:linear-gradient(180deg, ${x.sky[0]}, ${x.sky[1]})"></div>
    <div class="sun" style="background:${x.sun}"></div>
    <svg class="hills" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 120 Q60 80 120 110 T240 95 T300 105 V200 H0Z" fill="${x.hills[0]}"/>
      <path d="M0 150 Q80 115 150 140 T300 130 V200 H0Z" fill="${x.hills[1]}"/>
      <path d="M0 175 Q90 150 170 172 T300 165 V200 H0Z" fill="${x.hills[2]}"/>
    </svg>
    <div class="clouds" aria-hidden="true"><i></i><i></i><i></i></div>`;
}

export default {
  id: 'lab',
  label: 'Lab',
  build(root) {
    let i = 0;
    root.innerHTML = `
      <div class="cabin">
        <div class="cabin__info">
          <p class="cabin__num"><span class="num">#1</span><span class="ghost">${esc(EXPERIMENTS[0].title)}</span></p>
          <h3 class="cabin__title"></h3>
          <p class="cabin__blurb"></p>
          <a class="cabin__link mono" target="_blank" rel="noopener">see the code ↗</a>
          <div class="cabin__nav"${EXPERIMENTS.length < 2 ? ' hidden' : ''}>
            <button type="button" class="tool mono" data-dir="-1">← back</button>
            <button type="button" class="tool mono" data-dir="1">next destination →</button>
          </div>
        </div>
        <div class="plane">
          <div class="plane__bezel">
            <div class="plane__glass"><div class="plane__scene"></div></div>
            <button type="button" class="plane__blind" aria-label="Raise the window blind"><span class="mono">pull ↑</span></button>
          </div>
          <p class="plane__sign mono"><span class="seatbelt">●</span> fasten seatbelt</p>
        </div>
      </div>`;

    const sceneEl = root.querySelector('.plane__scene');
    const blind = root.querySelector('.plane__blind');
    const seat = root.querySelector('.seatbelt');
    const gsap = window.gsap;

    const show = (dir = 0) => {
      const x = EXPERIMENTS[i];
      root.querySelector('.num').textContent = `#${i + 1}`;
      root.querySelector('.ghost').textContent = x.title;
      root.querySelector('.cabin__title').textContent = x.title;
      root.querySelector('.cabin__blurb').textContent = x.blurb;
      const link = root.querySelector('.cabin__link');
      link.hidden = !x.href;
      if (x.href) link.href = x.href;
      if (!dir) { sceneEl.innerHTML = scene(x); return; }
      seat.classList.add('on');
      gsap.timeline({ onComplete: () => seat.classList.remove('on') })
        .to(sceneEl, { xPercent: -dir * 60, opacity: 0, filter: 'blur(6px)', duration: 0.4, ease: 'power2.in' })
        .call(() => { sceneEl.innerHTML = scene(x); })
        .fromTo(sceneEl, { xPercent: dir * 60, opacity: 0, filter: 'blur(6px)' }, { xPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power3.out' });
      gsap.fromTo('.cabin__info > *', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.4, delay: 0.3 });
    };
    show();

    root.querySelectorAll('[data-dir]').forEach((b) =>
      b.addEventListener('click', () => {
        const d = +b.dataset.dir;
        i = (i + d + EXPERIMENTS.length) % EXPERIMENTS.length;
        show(d);
      })
    );

    // the blind starts down; pull it up to see where you are
    let up = false;
    blind.addEventListener('click', () => {
      up = !up;
      gsap.to(blind, { yPercent: up ? -86 : 0, duration: 0.7, ease: up ? 'back.out(1.5)' : 'bounce.out' });
      blind.setAttribute('aria-label', up ? 'Lower the window blind' : 'Raise the window blind');
    });
    gsap.delayedCall(0.6, () => blind.click());
  },
};
