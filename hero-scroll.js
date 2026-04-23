// Hero scroll-reveal: the .hero__stage is sticky inside a 2x-tall .hero
// container. As the user scrolls through the extra viewport worth of height,
// we map that scroll progress (0 -> 1) onto the captions, lifting them from
// 60vh below their natural position up to rest. When progress hits 1 the
// sticky stage releases and the page scrolls normally.

(function () {
  const hero = document.querySelector('.hero');
  const captions = hero && hero.querySelector('.hero__captions');
  const wordmark = hero && hero.querySelector('.logo-wordmark');
  if (!hero || !captions) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const START_OFFSET_VH = 60;
  const LINE_MIN_REM = 1;
  const LINE_MAX_REM = 22;
  let rafId = null;

  function update() {
    rafId = null;
    const rect = hero.getBoundingClientRect();
    const vh = window.innerHeight;
    const scrolled = Math.max(0, -rect.top);
    const progress = Math.min(1, scrolled / vh);

    const translate = (1 - progress) * START_OFFSET_VH;
    captions.style.transform = `translate3d(0, ${translate}vh, 0)`;
    captions.style.opacity = progress.toFixed(3);

    if (wordmark) {
      const lineWidth = LINE_MIN_REM + progress * (LINE_MAX_REM - LINE_MIN_REM);
      wordmark.style.setProperty('--accent-line-width', lineWidth.toFixed(2) + 'rem');
    }
  }

  function schedule() {
    if (rafId === null) rafId = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();
})();
