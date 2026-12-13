/** CONTACT: a rotary phone. Click a finger-hole and it dials that link. */
import { LINKS } from '../content.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export default {
  id: 'contact',
  label: 'Contact',
  build(root) {
    // holes are spread over ~250° of the dial, starting near the finger stop
    const n = LINKS.length;
    const START = 60, SPAN = 250;
    const holes = LINKS.map((l, i) => ({ ...l, a: START + (i * SPAN) / Math.max(1, n - 1) }));

    root.innerHTML = `
      <div class="phone-wrap">
        <div class="phone-note hand">
          <p>let's build something ♡</p>
          <p class="phone-status">pick a hole and dial ↘</p>
        </div>
        <div class="phone">
          <div class="phone__handset" aria-hidden="true"></div>
          <div class="phone__body">
            <div class="phone__plate">
              ${holes.map((h) => `<span class="phone__label mono" style="--a:${h.a}deg">${esc(h.label)}</span>`).join('')}
              <div class="phone__dial">
                ${holes.map((h, i) => `<button type="button" class="phone__hole" style="--a:${h.a}deg" data-i="${i}" aria-label="Dial ${esc(h.label)}"></button>`).join('')}
                <div class="phone__center hand">akk<br><small>call me</small></div>
              </div>
              <span class="phone__stop" aria-hidden="true"></span>
            </div>
          </div>
        </div>
      </div>`;

    const dial = root.querySelector('.phone__dial');
    const status = root.querySelector('.phone-status');
    const STOP = 340;

    // cut real finger-holes in the dial so the labels on the plate show through
    const holeEls = [...root.querySelectorAll('.phone__hole')];
    const W = dial.clientWidth;
    const em = parseFloat(getComputedStyle(holeEls[0]).fontSize);
    const masks = holes.map((h, i) => {
      const rad = (h.a * Math.PI) / 180;
      const x = W / 2 + Math.sin(rad) * 6.3 * em;
      const y = W / 2 - Math.cos(rad) * 6.3 * em;
      const r = holeEls[i].offsetWidth / 2 - 2;
      return `radial-gradient(circle ${r}px at ${x}px ${y}px, transparent 97%, #000 100%)`;
    }).join(', ');
    dial.style.webkitMaskImage = masks;
    dial.style.maskImage = masks;
    dial.style.webkitMaskComposite = 'source-in';
    dial.style.maskComposite = 'intersect';
    let busy = false;

    root.querySelectorAll('.phone__hole').forEach((b) =>
      b.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        const h = holes[+b.dataset.i];
        const turn = STOP - h.a;            // rotate clockwise until the hole meets the stop
        status.textContent = `dialing ${h.label}…`;
        window.gsap.timeline({ onComplete: () => { busy = false; } })
          .to(dial, { rotation: turn, duration: 0.25 + turn / 600, ease: 'power2.inOut' })
          .to(dial, { rotation: 0, duration: 0.25 + turn / 450, ease: 'power1.out' })
          .call(() => {
            status.innerHTML = `ring ring! → <a href="${esc(h.href)}" target="_blank" rel="noopener">${esc(h.label)}</a>`;
            if (h.href && h.href !== '#') window.open(h.href, h.href.startsWith('mailto:') ? '_self' : '_blank', 'noopener');
          });
      })
    );
  },
};
