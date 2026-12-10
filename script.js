'use strict';
const root = document.documentElement;
const cv = getComputedStyle.bind(null, root);
const isDark = () => root.dataset.mode ? root.dataset.mode === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;

document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('modeBtn').addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  root.dataset.mode = next;
  try { localStorage.setItem('trebka-mode', next); } catch (e) {}
  seed();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => seed());

// Header background: thin lines drift along a slowly changing flow field and
// bend away from the pointer. A still frame is drawn if reduced motion is set.
const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let w, h, pts = [], t = 0, bg, line;
const mouse = { x: -9999, y: -9999 };

const angle = (x, y) =>
  Math.sin(x * .0028 + t) * 1.6 + Math.cos(y * .0032 - t * .7) * 1.6 + Math.sin((x + y) * .0016 + t * .4);

function seed() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  w = canvas.clientWidth; h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  bg = cv().getPropertyValue('--bg').trim();
  const dark = isDark();
  line = `rgba(${cv().getPropertyValue('--lines').trim()},${dark ? .7 : .6})`;
  ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  pts = Array.from({ length: Math.round(w * h / 3200) }, () => ({ x: Math.random() * w, y: Math.random() * h }));
  if (still) for (let i = 0; i < 300; i++) tick();
}

function tick() {
  ctx.globalAlpha = .022; ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1; ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.beginPath();
  for (const p of pts) {
    let a = angle(p.x, p.y);
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 160) a += (1 - d / 160) * 2.2;
    const nx = p.x + Math.cos(a) * 1.5, ny = p.y + Math.sin(a) * 1.5;
    ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny);
    p.x = nx; p.y = ny;
    if (p.x < 0 || p.x > w || p.y < 0 || p.y > h || Math.random() < .0015) { p.x = Math.random() * w; p.y = Math.random() * h; }
  }
  ctx.stroke();
  t += .0009;
}

const header0 = canvas.parentElement;
header0.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; });
header0.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
addEventListener('resize', seed);
seed();
let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
if (!still) (function loop() { if (visible && !document.hidden) tick(); requestAnimationFrame(loop); })();

// cards fade in once as they scroll into view
const cards = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  cards.forEach((c, i) => { c.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(c); });
} else cards.forEach(c => c.classList.add('in'));
