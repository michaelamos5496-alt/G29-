/*
  Christmas / New Year theme. Styling lives in assets/css/festive.css.

  Switches itself off after 6 January 2027. The greeting changes from
  Christmas to New Year on 27 December.

  Must load after dynamic-island.js: it decorates the nav that script adds.
*/
(function () {
  const now = new Date();
  if (now >= new Date(2027, 0, 7)) return;

  const wish = now < new Date(2026, 11, 27) ? 'Merry Christmas' : 'Happy New Year';

  document.documentElement.classList.add('festive');

  // [hidden] keeps these invisible until festive.css has loaded.
  const lights = '<div class="festive-lights" aria-hidden="true" hidden></div>';
  const hello = (tag, text) => `<${tag} class="festive-greeting" hidden>${text}</${tag}>`;

  function addSnow(host) {
    const snow = document.createElement('div');
    snow.className = 'festive-snow';
    snow.setAttribute('aria-hidden', 'true');
    snow.hidden = true;
    for (let i = 0; i < 22; i++) {
      const flake = document.createElement('i');
      const time = 9 + Math.random() * 9;
      flake.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 4).toFixed(1)}px;--o:${(0.45 + Math.random() * 0.45).toFixed(2)};--t:${time.toFixed(1)}s;--d:-${(Math.random() * time).toFixed(1)}s`;
      snow.appendChild(flake);
    }
    host.appendChild(snow);
    // Only animate while on screen.
    new IntersectionObserver((entries) => {
      snow.classList.toggle('is-running', entries[entries.length - 1].isIntersecting);
    }).observe(host);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const add = (selector, where, html) => {
      const el = document.querySelector(selector);
      if (el) el.insertAdjacentHTML(where, html);
    };
    add('#siteNav', 'beforeend', lights);
    document.querySelectorAll('.nav__logo img, .footer-logo img').forEach((img) => {
      img.src = 'assets/images/g29-icon-christmas.svg';
    });
    add('.nav-menu__foot', 'afterbegin', hello('p', wish));
    add('.walkthrough__hint', 'afterbegin', hello('span', `${wish} from The Team That Cares`));
    add('.footer-band', 'afterbegin', lights);
    add('.footer-band__inner', 'afterbegin', hello('p', wish));

    if (window.G29_LITE) return; // low-data mode: no snow
    document.querySelectorAll('.walkthrough__pin, .footer-band').forEach(addSnow);
  });
})();
