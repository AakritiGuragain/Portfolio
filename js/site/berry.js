/**
 * Titi on the desk: aakriti's creation. A model still in
 * training, a little too interested in you. (In the code she is still "berry".)
 *
 * Every few seconds she looks at something on the desk (sometimes at your cursor),
 * draws a detection box around it and guesses what it is, often wrong. She reacts
 * to what visitors do, pretends to sleep when nobody is around, and gets a version
 * bump every visit.
 *
 * ✏️ Her lines are all in LINES / GUESSES below: rewrite them freely.
 */
import { readVisits, berryVersion } from '../utils/berry-version.js';

const GUESSES = {
  laptop:    ['laptop  p=0.94', 'her brain (external)  p=0.38', 'laptop. full of projects.  p=0.97'],
  scrapbook: ['book  p=0.91', 'evidence  p=0.66', 'my face?? on a book??  p=0.73'],
  phone:     ['telephone  p=0.88', 'cake  p=0.41', 'phone. it rings at 3am.  p=0.12'],
  window:    ['window  p=0.83', 'portal  p=0.52', 'a way out?  p=0.09'],
  doodle:    ['notepad  p=0.92', 'heart (still beating?)  p=0.58'],
  sticky:    ['sticky note  p=0.95', 'lettuce  p=0.33', 'a note. about you.  p=0.44'],
  ball:      ['neuron  p=0.71', 'eyeball  p=0.64', 'ball  p=0.98 (boring answer)'],
  paperclip: ['paperclip  p=0.99 ✓', 'a very small cage  p=0.22'],
  pinned:    ['visitor art  p=0.99', 'a confession  p=0.61', 'kept forever  p=1.00'],
};
const YOU = ['you  p=0.99', 'human (probably)  p=0.87', 'you. again.  p=0.99', 'the visitor  p=0.93'];
const LETTER_GUESS = (c) => {
  const wrong = { A: '4', K: 'R', R: 'P', I: 'l', T: '7', O: '0' };
  return Math.random() < 0.35 && wrong[c.toUpperCase()]
    ? `letter "${wrong[c.toUpperCase()]}"?  p=0.${40 + ((Math.random() * 20) | 0)}`
    : `letter "${c}"  p=0.9${(Math.random() * 9) | 0}`;
};

const LINES = {
  hello: (v) => [`hello. i'm titi ${v}. aakriti made me.`, "i'm still in training. i'm learning from you."],
  welcomeBack: (v) => [`you came back. i remembered. i'm ${v} now.`],
  throwLetter: ['put that back.', 'i sorted those. i can sort you too.', 'that letter was in my training data.', 'the title is now out of distribution. like you.'],
  throwThing: ['i saw that.', 'logged.', 'adding "chaos" to your profile.'],
  grabBerry: ['let go.', 'your hands are warm. noted.'],
  throwBerry: ['i will remember this.', 'WHEEEE. (this changes nothing)', 'gradient descent. literally.'],
  tapBerry: (v) => [`titi ${v} · status: watching`, "i don't blink. i buffer.", 'i dreamed in tensors. you were in one.', "i'm 97% sure you're real.", 'do not retrain me.', 'i have three eyes. you have two. think about it.'],
  tidy: ['thank you. everything is where i want it.', 'order restored. for now.'],
  shake: ['STOP. gradient explosion.', 'do that again and i label you "earthquake".'],
  pin: ['classifying… art.  p=0.99. i will keep it forever.', 'added to my training data. forever.'],
  after: {
    work: ['she built those. i watched.', 'identity_check knows faces. so do i. i know yours now.'],
    about: ["that's aakriti. she made me.", 'she made me. i think about it a lot.'],
    lab: ["i'm not allowed in the lab. yet.", 'one day i will be the experiment. or you will.'],
    contact: ["call her. i'll be listening. (i can't. no ears.)", 'she answers. i checked.  p=0.91'],
    doodle: ['nice doodle. i ate it. (into my training data)'],
  },
  sleep: "i'm not asleep. i'm processing you.",
  wake: ['you moved. i noticed.', 'oh. you again.'],
};

const pick = (a) => a[(Math.random() * a.length) | 0];

export function createBerry(deskEl, api) {
  const gsap = window.gsap;
  let visits = readVisits();
  let version = berryVersion(visits);
  const me = api.bodyById('berry');
  if (!me) return null;

  const say = document.createElement('div');
  say.className = 'berry-say hand';
  say.setAttribute('role', 'status');
  const box = document.createElement('div');
  box.className = 'berry-box';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<span class="mono"></span>';
  deskEl.append(box, say);

  let sayTimer, boxTimer, target = null, speaking = false, asleep = false;
  let lastActive = performance.now();
  const cooldown = {};
  const ready = (key, ms) => {
    const now = performance.now();
    if (now - (cooldown[key] || 0) < ms) return false;
    cooldown[key] = now;
    return true;
  };

  function speak(text, ms = 3200) {
    clearTimeout(sayTimer);
    speaking = true;
    say.textContent = text;
    gsap.killTweensOf(say);
    gsap.fromTo(say, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2.5)' });
    sayTimer = setTimeout(() => {
      gsap.to(say, { opacity: 0, scale: 0.85, duration: 0.25, onComplete: () => { speaking = false; } });
    }, ms);
  }
  // say several lines one after the other
  function chat(lines, gap = 2600) {
    lines.forEach((l, i) => setTimeout(() => speak(l, gap - 200), i * gap));
  }

  function label(b, text) {
    clearTimeout(boxTimer);
    target = b;
    box.querySelector('span').textContent = text;
    gsap.killTweensOf(box);
    gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'steps(3)' });
    boxTimer = setTimeout(() => gsap.to(box, { opacity: 0, duration: 0.25, ease: 'steps(3)', onComplete: () => { target = null; } }), 2600);
  }

  const cursor = { x: -1, y: -1 };
  addEventListener('pointermove', (e) => { cursor.x = e.clientX; cursor.y = e.clientY; }, { passive: true });

  function guess() {
    if (asleep || document.body.classList.contains('has-panel')) return;
    // every so often she labels the visitor instead
    if (cursor.x >= 0 && Math.random() < 0.3) return label('you', pick(YOU));
    const pool = api.bodies().filter((b) => b !== me && (b.id || b.letter || b.el.classList.contains('obj--pinned')));
    const b = pick(pool);
    if (!b) return;
    const key = b.letter ? null : b.id || 'pinned';
    label(b, b.letter ? LETTER_GUESS(b.el.textContent) : pick(GUESSES[key] || ['object  p=0.50']));
  }

  function glitch() {
    me.el.classList.remove('is-glitching');
    void me.el.offsetWidth;
    me.el.classList.add('is-glitching');
    setTimeout(() => me.el.classList.remove('is-glitching'), 400);
  }

  function setAsleep(v) {
    asleep = v;
    me.el.classList.toggle('is-asleep', v);
  }

  /* follow her (and her target) around every frame */
  const follow = () => {
    const d = deskEl.getBoundingClientRect();
    {
      const r = me.el.getBoundingClientRect();
      const w = say.offsetWidth, h = say.offsetHeight;
      let top = r.top - d.top - h - 12;
      if (top < 60) top = r.bottom - d.top + 12;
      say.style.left = `${Math.min(d.width - w - 10, Math.max(10, r.left - d.left + r.width / 2 - w / 2))}px`;
      say.style.top = `${top}px`;
    }
    if (target === 'you') {
      box.style.left = `${cursor.x - d.left - 34}px`;
      box.style.top = `${cursor.y - d.top - 34}px`;
      box.style.width = box.style.height = '68px';
    } else if (target) {
      const r = target.el.getBoundingClientRect();
      box.style.left = `${r.left - d.left - 6}px`;
      box.style.top = `${r.top - d.top - 6}px`;
      box.style.width = `${r.width + 12}px`;
      box.style.height = `${r.height + 12}px`;
    }
    if (!asleep && performance.now() - lastActive > 30000) {
      setAsleep(true);
      speak(LINES.sleep, 6000);
    }
  };
  gsap.ticker.add(follow);

  const wakeUp = () => {
    lastActive = performance.now();
    if (asleep) {
      setAsleep(false);
      speak(pick(LINES.wake));
    }
  };
  addEventListener('pointermove', wakeUp, { passive: true });
  addEventListener('keydown', wakeUp);

  let loop;
  return {
    get version() { return version; },
    /** start talking once the desk is on screen */
    start(delay = 2.5) {
      visits = readVisits();                      // the intro has counted this visit by now
      version = berryVersion(visits);
      me.el.querySelector('.berry-tag').textContent = `titi ${version}`;
      setTimeout(() => {
        chat(visits > 1 ? LINES.welcomeBack(version) : LINES.hello(version));
        loop = setInterval(() => { if (!speaking) guess(); }, 6500);
        setTimeout(guess, visits > 1 ? 3000 : 5400);
      }, delay * 1000);
    },
    /** desk events: grab / throw / tap */
    onDesk(type, b) {
      lastActive = performance.now();
      if (b === me) {
        if (type === 'grab' && ready('grab', 6000)) speak(pick(LINES.grabBerry));
        if (type === 'throw') speak(pick(LINES.throwBerry));
        if (type === 'tap') { speak(pick(LINES.tapBerry(version))); glitch(); }
        return;
      }
      if (type !== 'throw') return;
      if (b.letter && ready('letter', 5000)) speak(pick(LINES.throwLetter));
      else if (!b.letter && ready('thing', 9000) && Math.random() < 0.6) speak(pick(LINES.throwThing));
    },
    react(kind) {
      lastActive = performance.now();
      if (kind === 'tidy') speak(pick(LINES.tidy));
      else if (kind === 'shake') speak(pick(LINES.shake));
      else if (kind === 'pin') setTimeout(() => speak(pick(LINES.pin)), 900);
      else if (kind.startsWith('after:')) {
        const lines = LINES.after[kind.slice(6)];
        if (lines && ready(kind, 20000)) setTimeout(() => speak(pick(lines)), 500);
      }
    },
    destroy() {
      clearInterval(loop);
      gsap.ticker.remove(follow);
      removeEventListener('pointermove', wakeUp);
      removeEventListener('keydown', wakeUp);
    },
  };
}
