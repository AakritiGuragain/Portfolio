/** ABOUT: a spiral scrapbook. Lined notes on the left, polaroid + sticker toolbox on the right. */
import { ABOUT } from '../content.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tilt = () => (Math.random() * 10 - 5).toFixed(1);
const STICKER_COLORS = ['var(--pink)', 'var(--cream)', 'var(--sage-soft)', 'var(--paper)', 'var(--pink-deep)'];

export default {
  id: 'about',
  label: 'About',
  build(root) {
    root.innerHTML = `
      <div class="book">
        <div class="book__page book__page--left">
          <p class="book__label mono">page 01 · hello</p>
          ${ABOUT.hello.map((l) => `<p class="hand book__line">${esc(l)}</p>`).join('')}
          <ul class="book__facts">
            ${ABOUT.facts.map(([k, v]) => `<li><span class="mono">${esc(k)}</span><span class="hand">${esc(v)}</span></li>`).join('')}
          </ul>
          <span class="book__doodle hand" aria-hidden="true">✿</span>
        </div>
        <div class="book__spiral" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
        <div class="book__page book__page--right">
          <figure class="book__polaroid" style="rotate:${tilt()}deg">
            <div class="book__photo mono">[ your photo ]</div>
            <figcaption class="hand">me, probably</figcaption>
          </figure>
          <p class="book__label mono">toolbox</p>
          <div class="book__stickers">
            ${ABOUT.toolbox.map((t, i) => `<span class="sticker mono" style="rotate:${tilt()}deg;background:${STICKER_COLORS[i % STICKER_COLORS.length]}">${esc(t)}</span>`).join('')}
          </div>
        </div>
      </div>`;

    // stickers can be peeled and nudged a little
    root.querySelectorAll('.sticker').forEach((s) =>
      s.addEventListener('click', () => window.gsap.to(s, { rotate: `+=${Math.random() * 40 - 20}`, scale: 1.15, duration: 0.15, yoyo: true, repeat: 1 }))
    );
  },
};
