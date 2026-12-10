'use strict';
const root = document.documentElement;
const isDark = () => root.dataset.mode ? root.dataset.mode === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;

document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('modeBtn').addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  root.dataset.mode = next;
  try { localStorage.setItem('trebka-mode', next); } catch (e) {}
  readColor();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => readColor());

// Header background: a grid of dots that swell in slow waves and around the pointer.
const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GAP = 30;
let w, h, rgb = '20,128,74', t = 0, visible = true;
const mouse = { x: -9999, y: -9999 };

function readColor() { rgb = getComputedStyle(root).getPropertyValue('--dots').trim(); if (still) draw(); }

function size() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  w = canvas.clientWidth; h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (still) draw();
}

function draw() {
  ctx.clearRect(0, 0, w, h);
  for (let x = GAP / 2; x < w; x += GAP) for (let y = GAP / 2; y < h; y += GAP) {
    const wave = (Math.sin(x * .012 + t) + Math.sin(y * .014 - t * .8) + 2) / 4;      // 0..1
    const d = Math.hypot(x - mouse.x, y - mouse.y);
    const near = d < 150 ? (1 - d / 150) : 0;
    const r = 1 + wave * 1.6 + near * 3.2;
    ctx.fillStyle = `rgba(${rgb},${.1 + wave * .22 + near * .5})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }
}

const hero = canvas.parentElement;
hero.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; });
hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
addEventListener('resize', size);
readColor(); size();
if (!still) (function loop() { if (visible && !document.hidden) { t += .012; draw(); } requestAnimationFrame(loop); })();

// screenshots fade in once as they scroll into view
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  items.forEach(i => io.observe(i));
} else items.forEach(i => i.classList.add('in'));
