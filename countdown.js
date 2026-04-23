(function () {
  'use strict';

  const timeline = document.querySelector('.timeline');
  const root = document.getElementById('countdown');
  if (!timeline || !root) return;

  let milestones;
  try {
    milestones = JSON.parse(timeline.getAttribute('data-milestones'));
  } catch (err) {
    console.warn('[TDML countdown] bad data-milestones JSON:', err);
    return;
  }
  if (!Array.isArray(milestones) || milestones.length === 0) return;

  const events = milestones
    .map(m => ({ name: m.name, t: Date.parse(m.ts) }))
    .filter(m => Number.isFinite(m.t))
    .sort((a, b) => a.t - b.t);

  const targetEl = document.getElementById('countdown-target');
  const daysEl   = document.getElementById('cd-days');
  const hoursEl  = document.getElementById('cd-hours');
  const minsEl   = document.getElementById('cd-mins');
  const secsEl   = document.getElementById('cd-secs');

  const pad = n => String(n).padStart(2, '0');

  function nextEvent(now) {
    for (const e of events) if (e.t > now) return e;
    return null;
  }

  let current = null;
  let timer = null;

  function tick() {
    const now = Date.now();
    const next = nextEvent(now);

    if (!next) {
      root.hidden = true;
      if (timer) { clearInterval(timer); timer = null; }
      return;
    }

    if (next !== current) {
      current = next;
      targetEl.textContent = next.name;
      root.hidden = false;
    }

    let delta = Math.max(0, next.t - now);
    const d = Math.floor(delta / 86400000); delta -= d * 86400000;
    const h = Math.floor(delta / 3600000);  delta -= h * 3600000;
    const m = Math.floor(delta / 60000);    delta -= m * 60000;
    const s = Math.floor(delta / 1000);

    daysEl.textContent  = pad(d);
    hoursEl.textContent = pad(h);
    minsEl.textContent  = pad(m);
    secsEl.textContent  = pad(s);
  }

  tick();
  timer = setInterval(tick, 1000);
})();
