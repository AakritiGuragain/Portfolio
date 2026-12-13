/** DOODLE: visitors draw something and pin it to the desk (kept in this browser). */
const PENS = [
  { name: 'berry', color: '#7d2a4d', w: 4 },
  { name: 'pink', color: '#e7859f', w: 4 },
  { name: 'highlighter', color: 'rgba(245,185,200,0.6)', w: 16 },
];

export default {
  id: 'doodle',
  label: 'Leave a doodle',
  build(root, ctx) {
    root.innerHTML = `
      <div class="pad">
        <p class="pad__title hand">leave something ♡</p>
        <div class="pad__tools">
          ${PENS.map((p, i) => `<button type="button" class="pen ${i ? '' : 'is-on'}" data-i="${i}" style="--c:${p.color}" aria-label="${p.name} pen"></button>`).join('')}
          <button type="button" class="tool mono" data-clear>clear</button>
        </div>
        <canvas class="pad__canvas" aria-label="Drawing area"></canvas>
        <p class="pad__tip mono">drag to draw · on a trackpad: click once to start, click again to stop</p>
        <button type="button" class="tool tool--solid mono" data-pin>pin it to the desk ⤴</button>
      </div>`;

    const canvas = root.querySelector('canvas');
    const g = canvas.getContext('2d');
    let pen = PENS[0];
    let drawn = false;

    // size the drawing surface from its layout size (offsetWidth ignores the panel's
    // grow-in animation, which getBoundingClientRect would catch mid-scale), sharp on retina
    const W = () => canvas.offsetWidth, H = () => canvas.offsetHeight;
    const size = () => {
      const keep = drawn ? canvas.toDataURL() : null;
      const dpr = Math.min(3, devicePixelRatio || 1);
      canvas.width = Math.round(W() * dpr);
      canvas.height = Math.round(H() * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.lineCap = g.lineJoin = 'round';
      if (keep) { const img = new Image(); img.onload = () => g.drawImage(img, 0, 0, W(), H()); img.src = keep; }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    // pointer → canvas coordinates (scaled, in case the panel is still animating)
    const pt = (e) => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) * (W() / r.width), (e.clientY - r.top) * (H() / r.height)];
    };

    // smooth strokes: draw curves through the midpoints of the last few points
    let pts = null;
    const stroke = (p) => {
      pts.push(p);
      if (pts.length < 3) return;
      const [a, b, c] = pts.slice(-3);
      g.strokeStyle = pen.color;
      g.lineWidth = pen.w;
      g.beginPath();
      g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      g.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2);
      g.stroke();
      drawn = true;
    };
    const dot = (p) => {
      g.fillStyle = pen.color;
      g.beginPath(); g.arc(p[0], p[1], pen.w / 2, 0, Math.PI * 2); g.fill();
      drawn = true;
    };

    // two ways to draw: hold & drag (mouse, finger, pen) — or, for trackpads,
    // click once to put the pen down, move, click again to lift it
    let down = null, sticky = false;
    canvas.addEventListener('pointerdown', (e) => {
      if (sticky) return;
      canvas.setPointerCapture(e.pointerId);
      down = { p: pt(e), t: performance.now(), moved: false };
      pts = [down.p, down.p];
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!pts) return;
      const p = pt(e);
      if (down && Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) > 3) down.moved = true;
      stroke(p);
    });
    canvas.addEventListener('pointerup', (e) => {
      if (sticky) { sticky = false; pts = null; canvas.classList.remove('is-sticky'); return; }
      if (down && !down.moved && performance.now() - down.t < 300 && e.pointerType === 'mouse') {
        sticky = true;                                   // a click: keep drawing until the next click
        canvas.classList.add('is-sticky');
        dot(down.p);
      } else {
        if (down && !down.moved) dot(down.p);
        pts = null;
      }
      down = null;
    });
    canvas.addEventListener('pointercancel', () => { pts = null; down = null; sticky = false; canvas.classList.remove('is-sticky'); });
    canvas.addEventListener('pointerleave', () => { if (sticky) { pts = null; sticky = false; canvas.classList.remove('is-sticky'); } });

    root.querySelectorAll('.pen').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('.pen').forEach((x) => x.classList.remove('is-on'));
      b.classList.add('is-on');
      pen = PENS[+b.dataset.i];
    }));
    root.querySelector('[data-clear]').addEventListener('click', () => { g.clearRect(0, 0, W(), H()); drawn = false; });
    root.querySelector('[data-pin]').addEventListener('click', () => {
      if (!drawn) { window.gsap.fromTo(canvas, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(3,0.3)' }); return; }
      ctx.onPin?.(canvas.toDataURL('image/png'));
    });
    return () => ro.disconnect();
  },
};
