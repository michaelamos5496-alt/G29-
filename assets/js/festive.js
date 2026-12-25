/*
  Christmas / New Year theme for phones and tablets. Styling lives in
  assets/css/festive.css, which is only applied up to 1024px wide.

  Switches itself off after 6 January 2027. The greeting changes from
  Christmas to New Year on 27 December.

  Must load after dynamic-island.js: it decorates the nav that script adds.
*/
(function () {
  const now = new Date();
  if (now >= new Date(2027, 0, 7)) return;

  const wish = now < new Date(2026, 11, 27) ? 'Merry Christmas' : 'Happy New Year';

  document.documentElement.classList.add('festive');

  // [hidden] keeps these invisible on desktop, where festive.css isn't applied.
  // (It has no effect on <svg> itself, hence the hat's <span>.)
  const lights = '<div class="festive-lights" aria-hidden="true" hidden></div>';
  const hello = (tag, text) => `<${tag} class="festive-greeting" hidden>${text}</${tag}>`;
  const hat = '<span class="festive-hat" aria-hidden="true" hidden><svg viewBox="0 0 24 18" width="24" height="18"><path d="M4 13C5 6 9 2 14 2c4 0 6 3 7 7l-3 .5C17 8 16 7.500 15.500 7.500L18 13z" fill="#C62835"/><rect x="2" y="12" width="18" height="4.500" rx="2.250" fill="#fff" stroke="#D5DBD9" stroke-width=".6"/><circle cx="20" cy="10" r="2.500" fill="#fff" stroke="#D5DBD9" stroke-width=".6"/></svg></span>';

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
    add('.nav__logo', 'beforeend', hat);
    add('.nav-menu__foot', 'afterbegin', hello('p', wish));
    add('.walkthrough__hint', 'afterbegin', hello('span', `${wish} from The Team That Cares`));
    add('.footer-band', 'afterbegin', lights);
    add('.footer-band__inner', 'afterbegin', hello('p', wish));

    if (window.G29_LITE) return; // low-data mode: no snow
    document.querySelectorAll('.walkthrough__pin, .footer-band').forEach(addSnow);
  });
})();
