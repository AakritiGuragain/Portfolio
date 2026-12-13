import { introMode, markIntroSeen } from './utils/motion.js';
import { initSite, revealSite } from './site/site.js';
import { playIntro } from './intro/intro.js';

const mode = introMode();

if (mode !== 'none' && 'scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
}

initSite();

const skipIntro = () => {
  document.getElementById('intro')?.remove();
  revealSite({ quick: true });
};

if (mode === 'none' || !window.gsap) {
  skipIntro();
} else {
  markIntroSeen();
  playIntro({ mode, onHandoff: () => revealSite() }).catch((err) => {
    console.error('[intro]', err);
    skipIntro();
  });
}
