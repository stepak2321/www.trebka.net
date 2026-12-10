'use strict';
// Hero canvas: drifting glowing orbs linked by lines; the pointer pushes them
// away, a click (or tap) launches a burst of balls that bounce off the edges.
(() => {
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#7c9cff', '#ff7ad9', '#35e6ff', '#5ee077'];
  let w, h, dpr, orbs = [], shots = [];
  const mouse = { x: -999, y: -999 };

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, w * h / 9000));
    orbs = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4,
      r: 1.2 + Math.random() * 2.2, c: colors[Math.floor(Math.random() * colors.length)]
    }));
  }

  const hero = canvas.parentElement;
  const pos = e => { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; };
  hero.addEventListener('pointermove', pos);
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('a')) return;
    pos(e);
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 5;
      shots.push({ x: mouse.x, y: mouse.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: colors[i % colors.length] });
    }
  });

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const o of orbs) {
      const dx = o.x - mouse.x, dy = o.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 130 && d > 0) { o.vx += dx / d * .25; o.vy += dy / d * .25; }
      o.vx *= .985; o.vy *= .985;
      if (Math.hypot(o.vx, o.vy) < .15) { o.vx += (Math.random() - .5) * .05; o.vy += (Math.random() - .5) * .05; }
      o.x += o.vx; o.y += o.vy;
      if (o.x < 0 || o.x > w) o.vx *= -1;
      if (o.y < 0 || o.y > h) o.vy *= -1;
    }
    for (let i = 0; i < orbs.length; i++) for (let j = i + 1; j < orbs.length; j++) {
      const a = orbs[i], b = orbs[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 120) { ctx.strokeStyle = `rgba(124,156,255,${(1 - d / 120) * .35})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (const o of orbs) {
      ctx.shadowColor = o.c; ctx.shadowBlur = 12; ctx.fillStyle = o.c;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill();
    }
    shots = shots.filter(s => (s.life -= .012) > 0);
    for (const s of shots) {
      s.x += s.vx; s.y += s.vy; s.vx *= .985; s.vy *= .985;
      if (s.x < 4 || s.x > w - 4) s.vx *= -1;
      if (s.y < 4 || s.y > h - 4) s.vy *= -1;
      ctx.globalAlpha = s.life; ctx.shadowColor = s.c; ctx.shadowBlur = 16; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    if (!still) requestAnimationFrame(frame);
  }

  addEventListener('resize', () => { resize(); if (still) frame(); });
  resize(); frame();
  document.getElementById('year').textContent = new Date().getFullYear();
})();
