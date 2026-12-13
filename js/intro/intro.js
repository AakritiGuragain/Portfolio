/**
 * The portal.
 *
 *   dreaming      she's asleep. the visitor has to press & hold to wake her
 *                 (mouse, finger or space). let go too early and she dozes off.
 *   waking        eyes pop open, she smiles, "oh! hi ♡", the machine labels her.
 *   dive          she looks at you; the camera falls into her eye.
 *   latent space  inside: points drift and become a name.
 *   output        hand-off: the real page appears under the particles.
 *
 * playIntro({ mode, onHandoff }) → Promise that resolves once the intro is gone.
 */
import { createFace, VIEW } from './face.js';
import { createVoid } from './void.js';
import { fontsReady, isSmallScreen } from '../utils/motion.js';
import { bumpVisits, berryVersion } from '../utils/berry-version.js';

const $ = (s) => document.querySelector(s);
const HOLD_SECONDS = 1.3;   // how long a hold takes to wake her
const DOZE_SECONDS = 0.9;   // how fast she falls back asleep after letting go

/** Typewriter tween for the machine voice. */
function type(el, text, cps = 28) {
  const p = { n: 0 };
  return window.gsap.to(p, {
    n: text.length,
    duration: text.length / cps,
    ease: 'none',
    onStart: () => window.gsap.set(el, { opacity: 1 }),
    onUpdate: () => {
      const n = Math.round(p.n);
      el.textContent = text.slice(0, n) + (n < text.length ? '▍' : '');
    },
  });
}

export async function playIntro({ mode = 'full', onHandoff } = {}) {
  const gsap = window.gsap;
  const intro = $('#intro');
  const svg = $('#stage');
  const canvas = $('#void');
  const caption = $('#caption');
  const subtitle = $('#subtitle');
  const skipBtn = $('#skip');
  const hudTime = $('#hud-time');
  const hud = $('.intro__hud');
  const holdUI = $('#hold');
  const holdFill = holdUI.querySelector('.hold__fill');
  const short = mode !== 'full';
  const freezeAt = new URLSearchParams(location.search).get('t');   // dev: ?t=2.5

  // berry remembers you: every full visit, her flower grows a little (dev: ?visits=6)
  let visits = 1;
  if (!short) {
    const forced = parseInt(new URLSearchParams(location.search).get('visits'), 10);
    visits = forced || (freezeAt === null ? bumpVisits() : 1);
    const dim = document.querySelector('.hud__dim');
    if (dim) dim.textContent = `/ titi ${berryVersion(visits)}`;
  }

  const face = short ? null : createFace(svg, { visits });
  const vfx = createVoid(canvas, { small: isSmallScreen() });

  const titleParts = [...document.querySelectorAll('#hero-title [data-particle]')];
  const placeSubtitle = () => {
    const r = $('#hero-title').getBoundingClientRect();
    subtitle.style.top = `${r.bottom + Math.max(20, r.height * 0.25)}px`;
  };
  await fontsReady();
  vfx.prepare(titleParts);
  placeSubtitle();

  let resizeTimer;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { vfx.refresh(); placeSubtitle(); }, 150);
  };
  addEventListener('resize', onResize);

  return new Promise((resolve) => {
    let phase = short ? 'latent space' : 'dreaming';
    let handedOff = false;
    let finished = false;
    let stopHold = () => {};

    const setPhase = (p) => () => { phase = p; };
    const handoff = () => {
      if (handedOff) return;
      handedOff = true;
      intro.classList.add('is-released');
      onHandoff?.();
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      stopHold();
      removeEventListener('resize', onResize);
      removeEventListener('keydown', onKey);
      face?.destroy();
      vfx.destroy();
      intro.remove();
      resolve();
    };

    const tl = gsap.timeline({
      paused: !short && freezeAt === null,
      onComplete: finish,
      onUpdate() {
        hudTime.textContent = `t = ${tl.time().toFixed(2).padStart(5, '0')} · ${phase}`;
      },
    });

    /* ───────────── waking up, then into her eye ───────────── */
    if (face) {
      const { eyes: { L, R }, mouth, look } = face;
      const both = [L, R];

      // silence… then she snaps awake. too fast.
      const S = 0.6;
      const { T } = face.eyes;
      tl.call(setPhase('…'), null, 0)
        .to(holdUI, { opacity: 0, y: 10, duration: 0.3 }, 0)
        .to(face.zzz, { opacity: 0, duration: 0.2 }, 0)
        .to(both, { open: 0, duration: 0.35, ease: 'power2.in' }, 0)               // she squeezes them shut
        .call(setPhase('awake'), null, S)
        .call(() => { face.glitch(320); intro.classList.add('is-dark'); }, null, S)
        .to(both, { open: 1, duration: 0.06, ease: 'none' }, S)                     // SNAP
        .to(mouth, { open: 1, duration: 0.3, ease: 'power4.out' }, S + 0.12)       // the stitches tear
        .to(face.blush, { opacity: 1, duration: 0.6 }, S + 0.2)
        .to(face.world, { rotation: 14, svgOrigin: '500 620', duration: 2.4, ease: 'power1.inOut' }, S + 0.3)   // the head tilt
        .fromTo(face.bubble, { opacity: 0, svgOrigin: '708 330' },
          { opacity: 1, duration: 0.2, ease: 'steps(2)' }, S + 0.5)
        .add(type(caption, `titi ${berryVersion(visits)} · status: awake · subject: you`), S + 0.5)
        .call(() => { look.w = 0; }, null, S + 0.5)                                 // she follows your cursor
        .to(face.tears, { strokeDashoffset: 0, duration: 1.6, ease: 'power1.in', stagger: 0.5 }, S + 0.8)   // ink tears
        .to(face.drops, { opacity: 1, duration: 0.2, stagger: 0.5 }, S + 2.2)
        .to(T, { open: 1, duration: 0.5, ease: 'expo.out' }, S + 1.2)              // …and the third one opens
        .to(face.boxes, { opacity: 1, duration: 0.3, ease: 'steps(3)', stagger: 0.12 }, S + 1.3)
        .call(() => face.glitch(180), null, S + 1.9)
        // she blinks. one eye forgets to.
        .to(L, { open: 0.05, duration: 0.08 }, S + 2.0)
        .to(L, { open: 1, duration: 0.2 }, S + 2.1)
        .to(R, { open: 0.05, duration: 0.08 }, S + 2.45)
        .to(R, { open: 1, duration: 0.2 }, S + 2.55);

      const D = S + 2.9;   // the dive
      tl.call(setPhase('dive'), null, D)
        .call(() => { look.x = 0; look.y = 0; }, null, D)
        .to(look, { w: 1, duration: 0.5, ease: 'power2.out' }, D)          // …and looks right at you
        .add(type(caption, 'come closer. i want to see what you see.'), D + 0.05)
        .to([face.boxes, face.bubble], { opacity: 0, duration: 0.25, ease: 'steps(3)' }, D + 0.2)
        .call(() => face.glitch(200), null, D + 0.5)
        .call(() => intro.classList.remove('is-dark'), null, D + 1.6)
        .to(face.world, { rotation: 0, svgOrigin: '500 620', duration: 0.45, ease: 'power2.inOut' }, D + 0.1)   // head straight for the dive
        .to(caption, { opacity: 0, duration: 0.3 }, D + 0.8)
        .call(() => { face.setInk(false); face.stopIdle(); }, null, D + 0.6)
        .to(svg, { attr: { viewBox: VIEW.pupil }, duration: 1.7, ease: 'power4.in' }, D + 0.6)
        .to(svg, { filter: 'blur(3px)', duration: 0.4, ease: 'power2.in' }, D + 1.9)
        .to(intro, { backgroundColor: '#fbf1e4', duration: 0.25 }, D + 2.1)
        .set(svg, { display: 'none' }, D + 2.35)
        .addLabel('void', D + 2.3);
    } else {
      gsap.set([svg, holdUI], { display: 'none' });
      gsap.set(intro, { backgroundColor: '#fbf1e4' });
      tl.addLabel('void', 0);
    }

    /* ───────────── the void, the name, the hand-off ───────────── */
    const formDur = short ? 1.3 : 2.2;
    const hold = short ? 0.5 : 1.0;
    const handAt = `void+=${0.3 + formDur + hold}`;

    tl.call(setPhase('latent space'), null, 'void')
      .to(canvas, { opacity: 1, duration: 0.6 }, 'void')
      .to(vfx.state, { alpha: 1, duration: 0.9, ease: 'power1.out' }, 'void')
      .to(vfx.state, { form: 1, duration: formDur, ease: 'none' }, 'void+=0.3')
      .to(vfx.state, { lines: 0.25, duration: formDur * 0.8 }, 'void+=0.8')
      .call(setPhase('output'), null, `void+=${0.3 + formDur * 0.85}`)
      .to(subtitle, { opacity: 1, y: 0, duration: 1, ease: 'expo.out' }, `void+=${0.3 + formDur * 0.8}`)

      .call(handoff, null, handAt)
      .to(intro, { backgroundColor: 'rgba(251,241,228,0)', duration: 1.2, ease: 'power2.inOut' }, handAt)
      .to(vfx.state, { release: 1, duration: 1.5, ease: 'power2.in' }, handAt)
      .to([subtitle, hud, skipBtn], { opacity: 0, duration: 0.6 }, handAt);

    /* ───────────── the gesture: press & hold to wake her ───────────── */
    if (face && freezeAt === null) {
      let p = 0, holding = false, woke = false, grumbled = 0, last = performance.now();
      const startedAt = last;
      let nudged = false;

      gsap.fromTo(holdUI, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.6, ease: 'expo.out' });
      gsap.delayedCall(0.9, () => { if (!woke) type(caption, `booting titi ${berryVersion(visits)}… do not look away`); });

      const down = (e) => {
        if (woke || e.target.closest?.('#skip')) return;
        if (e.type === 'keydown' && (e.key !== ' ' && e.key !== 'Enter')) return;
        if (e.type === 'keydown') e.preventDefault();
        holding = true;
        holdUI.classList.add('is-holding');
      };
      const up = () => {
        if (!holding) return;
        holding = false;
        holdUI.classList.remove('is-holding');
        if (!woke && p > 0.15 && performance.now() - grumbled > 2500) {
          grumbled = performance.now();
          type(caption, 'not yet.');
        }
      };
      const tick = () => {
        const now = performance.now();
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (woke) return;
        p = holding ? Math.min(1, p + dt / HOLD_SECONDS) : Math.max(0, p - dt / DOZE_SECONDS);
        face.peek(p, holding);
        holdFill.style.strokeDashoffset = String(1 - p);
        gsap.set(svg, { x: holding ? (Math.random() - 0.5) * 3 * p : 0 });   // a little stir
        if (!nudged && now - startedAt > 9000 && p === 0) {
          nudged = true;
          type(caption, "(hold longer. she's almost awake.)");
        }
        if (p >= 1) {
          woke = true;
          stopHold();
          gsap.set(svg, { x: 0 });
          tl.play(0);
        }
      };

      intro.addEventListener('pointerdown', down);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
      addEventListener('blur', up);
      addEventListener('keydown', down);
      addEventListener('keyup', up);
      gsap.ticker.add(tick);
      stopHold = () => {
        intro.removeEventListener('pointerdown', down);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
        removeEventListener('blur', up);
        removeEventListener('keydown', down);
        removeEventListener('keyup', up);
        gsap.ticker.remove(tick);
      };
    } else if (face) {
      face.peek(1, false);
    }

    /* ───────────── skip ───────────── */
    const skip = () => {
      if (finished) return;
      tl.kill();
      stopHold();
      handoff();
      gsap.to(intro, { opacity: 0, duration: 0.5, ease: 'power2.out', onComplete: finish });
    };
    const onKey = (e) => { if (e.key === 'Escape') skip(); };
    skipBtn.addEventListener('click', skip);
    addEventListener('keydown', onKey);

    // dev: ?t=2.5 freezes the wake/dive timeline at that second
    if (freezeAt !== null) tl.pause(parseFloat(freezeAt) || 0, false);
  });
}
