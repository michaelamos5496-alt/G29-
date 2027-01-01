/*
  New Year theme. Styling lives in assets/css/festive.css.

  Switches itself off after END below (last day: 6 January 2027).

  Must load after dynamic-island.js: it decorates the nav that script adds.
*/
(function () {
  const END = new Date(2027, 0, 7); // first day without the theme
  if (new Date() >= END) return;

  const wish = 'Happy New Year 2027';

  document.documentElement.classList.add('festive');

  // [hidden] keeps these invisible until festive.css has loaded.
  const lights = '<div class="festive-lights" aria-hidden="true" hidden></div>';
  const hello = (tag, text) => `<${tag} class="festive-greeting" hidden>${text}</${tag}>`;

  function addConfetti(host) {
    const confetti = document.createElement('div');
    confetti.className = 'festive-confetti';
    confetti.setAttribute('aria-hidden', 'true');
    confetti.hidden = true;
    for (let i = 0; i < 22; i++) {
      const bit = document.createElement('i');
      const time = 9 + Math.random() * 9;
      bit.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--s:${(4 + Math.random() * 4).toFixed(1)}px;--o:${(0.5 + Math.random() * 0.45).toFixed(2)};--t:${time.toFixed(1)}s;--d:-${(Math.random() * time).toFixed(1)}s`;
      confetti.appendChild(bit);
    }
    host.appendChild(confetti);
    // Only animate while on screen.
    new IntersectionObserver((entries) => {
      confetti.classList.toggle('is-running', entries[entries.length - 1].isIntersecting);
    }).observe(host);
  }

  // Fireworks over the top of the hero. They stop once the visitor scrolls
  // into the walkthrough, so they never compete with the scroll video.
  function addFireworks(host) {
    const canvas = document.createElement('canvas');
    canvas.className = 'festive-fireworks';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    host.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colours = ['#F0C75E', '#FFD97A', '#FFF3D1', '#59C2BF'];
    let sparks = [], width = 0, height = 0, last = 0, nextBurst = 0, frame = 0;

    const atTop = () => window.scrollY < window.innerHeight * 0.4;

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function burst() {
      const x = width * (0.1 + Math.random() * 0.8);
      const y = height * (0.25 + Math.random() * 0.4);
      const colour = colours[Math.floor(Math.random() * colours.length)];
      const power = Math.min(width, 900) * (0.24 + Math.random() * 0.14);
      for (let i = 0; i < 56; i++) {
        const angle = (i / 56) * Math.PI * 2;
        const speed = power * (0.45 + Math.random() * 0.55);
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: 1.3 + Math.random() * 0.7, colour });
      }
    }

    function tick(now) {
      frame = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (atTop() && now >= nextBurst) {
        burst();
        nextBurst = now + 900 + Math.random() * 1100;
      }
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      sparks = sparks.filter((s) => (s.age += dt) < s.life);
      sparks.forEach((s) => {
        const drag = Math.pow(0.22, dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 42 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = 1 - Math.pow(s.age / s.life, 2);
        ctx.strokeStyle = s.colour;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.16, s.y - s.vy * 0.16);
        ctx.stroke();
      });
      if (atTop() || sparks.length) frame = requestAnimationFrame(tick);
    }

    function onScroll() {
      canvas.classList.toggle('is-off', !atTop());
      start();
    }

    function start() {
      if (frame || !atTop()) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    new ResizeObserver(resize).observe(canvas);
    window.addEventListener('scroll', onScroll, { passive: true });
    start();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const add = (selector, where, html) => {
      const el = document.querySelector(selector);
      if (el) el.insertAdjacentHTML(where, html);
    };
    add('#siteNav', 'beforeend', lights);
    add('.nav-menu__foot', 'afterbegin', hello('p', wish));
    add('.walkthrough__hint', 'afterbegin', hello('span', `${wish} <small>from The Team That Cares</small>`));
    add('.footer-band', 'afterbegin', lights);
    add('.footer-band__inner', 'afterbegin', hello('p', wish));

    // Low-data mode or reduced motion: no confetti or fireworks.
    if (window.G29_LITE || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.walkthrough__pin, .footer-band').forEach(addConfetti);
    document.querySelectorAll('.walkthrough__pin').forEach(addFireworks);
  });
})();
