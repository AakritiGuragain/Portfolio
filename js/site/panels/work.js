/** WORK: a tiny pink laptop. Folders on its desktop open draggable windows. */
import { PROJECTS } from '../content.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export default {
  id: 'work',
  label: 'Work',
  build(root) {
    const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    root.innerHTML = `
      <p class="panel__note hand">↙ playable content (open the folders!)</p>
      <div class="laptop">
        <div class="laptop__screen">
          <div class="os-bar mono"><span>✿ akk os</span><span class="os-clock">${clock()}</span></div>
          <div class="os-desktop">
            ${PROJECTS.map((p, i) => `
              <button type="button" class="os-icon" data-i="${i}">
                <span class="os-folder"></span><span class="os-name mono">${esc(p.folder)}</span>
              </button>`).join('')}
            <button type="button" class="os-icon" data-readme>
              <span class="os-file"></span><span class="os-name mono">readme.txt</span>
            </button>
          </div>
        </div>
        <div class="laptop__base"><span class="laptop__brand mono">akkbook</span></div>
      </div>`;

    const desktop = root.querySelector('.os-desktop');
    const timer = setInterval(() => { root.querySelector('.os-clock').textContent = clock(); }, 10000);
    let z = 5, n = 0;

    function openWindow(title, html) {
      const w = document.createElement('div');
      w.className = 'os-window';
      w.style.zIndex = ++z;
      w.style.left = `${8 + (n % 4) * 6}%`;
      w.style.top = `${10 + (n % 4) * 7}%`;
      n++;
      w.innerHTML = `
        <div class="os-window__bar"><span class="mono">${esc(title)}</span><button type="button" aria-label="Close window">✕</button></div>
        <div class="os-window__body">${html}</div>`;
      desktop.append(w);
      window.gsap.from(w, { scale: 0.6, opacity: 0, duration: 0.35, ease: 'back.out(2)' });
      w.querySelector('button').addEventListener('click', () =>
        window.gsap.to(w, { scale: 0.6, opacity: 0, duration: 0.2, onComplete: () => w.remove() })
      );
      w.addEventListener('pointerdown', () => { w.style.zIndex = ++z; });

      // drag by the title bar, kept inside the screen
      const bar = w.querySelector('.os-window__bar');
      bar.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        bar.setPointerCapture(e.pointerId);
        const sx = e.clientX, sy = e.clientY, ox = w.offsetLeft, oy = w.offsetTop;
        const move = (ev) => {
          const maxX = desktop.clientWidth - w.offsetWidth, maxY = desktop.clientHeight - w.offsetHeight;
          w.style.left = `${Math.max(0, Math.min(maxX, ox + ev.clientX - sx))}px`;
          w.style.top = `${Math.max(0, Math.min(maxY, oy + ev.clientY - sy))}px`;
        };
        const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
        bar.addEventListener('pointermove', move);
        bar.addEventListener('pointerup', up);
      });
    }

    desktop.addEventListener('click', (e) => {
      const icon = e.target.closest('.os-icon');
      if (!icon) return;
      if (icon.hasAttribute('data-readme')) {
        openWindow('readme.txt', `<p class="hand os-readme">hi! every folder here is a project.<br>open them, drag them around,<br>close them when you're done ♡</p>`);
        return;
      }
      const p = PROJECTS[+icon.dataset.i];
      openWindow(p.folder, `
        <div class="os-shot mono">[ screenshot goes here ]</div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.blurb)}</p>
        ${p.stack.length ? `<p class="os-chips">${p.stack.map((s) => `<span class="mono">${esc(s)}</span>`).join('')}</p>` : ''}
        ${p.links.length ? `<p class="os-links">${p.links.map((l) => `<a class="mono" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</p>` : ''}`);
    });

    return () => clearInterval(timer);
  },
};
