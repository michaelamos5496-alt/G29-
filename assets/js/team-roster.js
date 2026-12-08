/*
  Team — soft card grid with team filters.

  Groups: Leadership / Administration / Facilities. A row of pill tabs filters
  the grid (All shows every group under its own label). Each person is a
  rounded card: 4:5 portrait on a soft grey plate, name, role and team tag.
  On phones each team is a sideways swipe row with dots (style.css).
  Members without a `photo` get a gradient monogram card (their initials) —
  add `photo` (4:5 portrait, 720x900) and a small copy in
  assets/images/team/thumbs/ when provided.
*/
(function () {
  const IMG = 'assets/images/team/';
  const groups = [
    {
      id: 'leadership',
      label: 'Leadership',
      blurb: 'Setting the standard for every property in our care.',
      members: [
        { name: 'Gynette Koranteng', role: 'Chief Executive Officer', photo: IMG + 'gynette-koranteng-headshot.jpg' },
        { name: 'Samuel Koranteng', role: 'Director', photo: null }
      ]
    },
    {
      id: 'administration',
      label: 'Administration',
      blurb: 'Accounts, bookings and the paperwork behind every tenancy.',
      members: [
        { name: 'Michael Ofori', role: 'Accounts and Administration Officer', photo: IMG + 'michael-ofori-headshot.jpg' },
        { name: 'Estherphine Arthur', role: 'Administrative Assistant', photo: IMG + 'estherphine-arthur-headshot.jpg' },
        { name: 'Owuraku Achampong Forkuo-Kyei', role: 'Operations Officer', photo: null },
        { name: 'Gladys Dsane', role: 'Administrator, FD Concepts', photo: null }
      ]
    },
    {
      id: 'facilities',
      label: 'Facilities',
      blurb: 'On site every day, keeping homes and buildings in top shape.',
      members: [
        { name: 'John Emmanuel Forde', role: 'Facilities Supervisor', photo: IMG + 'john-emmanuel-forde-headshot.jpg', lead: true },
        { name: 'Richmond Odoom', role: 'Facilities Coordinator', photo: IMG + 'richmond-odoom-headshot.jpg' },
        { name: 'Belinda Konadu Yiadom', role: 'Facility Officer', photo: IMG + 'belinda-yiadom-headshot.jpg' },
        { name: 'Emmanuel Idi Dowuona', role: 'Facility Officer', photo: IMG + 'emmanuel-idi-dowuona-headshot.jpg' },
        { name: 'Isaac Lamptey', role: 'Facility Officer', photo: IMG + 'isaac-lamptey-headshot.jpg' },
        { name: 'Patrick Sampson', role: 'General Services and Facility Officer', photo: IMG + 'patrick-sampson-headshot.jpg' },
        { name: 'Kobena Essandoh Coleman', role: 'Facility Assistant', photo: IMG + 'kobena-coleman-headshot.jpg' }
      ]
    }
  ];

  const root = document.getElementById('roster');
  const tabsEl = document.getElementById('teamTabs');
  if (!root || !tabsEl) return;

  const pad = (n) => String(n).padStart(2, '0');
  const initials = (m) => { const p = m.name.split(' '); return (p[0][0] + p[p.length - 1][0]).toUpperCase(); };
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const total = groups.reduce((t, g) => t + g.members.length, 0);

  /* ---------- Tabs ---------- */
  const tabs = [{ id: 'all', label: 'All', count: total }].concat(groups.map((g) => ({ id: g.id, label: g.label, count: g.members.length })));
  tabsEl.innerHTML = tabs.map((t, i) => `
    <button type="button" role="tab" class="team3__tab" id="tab-${t.id}" data-filter="${t.id}"
      aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-controls="roster">
      ${t.label}<span class="team3__tab-n">${t.count}</span>
    </button>`).join('') + '<span class="team3__tab-ink" aria-hidden="true"></span>';

  /* ---------- Cards ---------- */
  let n = 0;
  root.innerHTML = groups.map((g, gi) => `
    <section class="team3__group team3__group--${g.id}" data-group="${g.id}" aria-labelledby="grp-${g.id}">
      <header class="team3__group-head">
        <span class="team3__group-no">${pad(gi + 1)}</span>
        <h2 class="team3__group-title" id="grp-${g.id}">${g.label}</h2>
        <p class="team3__group-blurb">${g.blurb}</p>
      </header>
      <ul class="team3__grid">
        ${g.members.map((m) => {
          const i = n++;
          const media = m.photo
            ? `<img src="${m.photo}" alt="Portrait of ${esc(m.name)}" width="720" height="900" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async">`
            : `<span class="team3__mono" aria-hidden="true">${initials(m)}</span>`;
          const tag = m.lead ? 'Team lead' : g.label;
          return `
        <li class="team3__card${m.photo ? '' : ' team3__card--mono'}${m.lead ? ' team3__card--lead' : ''}" style="--d:${i % 4}">
          <figure class="team3__media">${media}<span class="team3__tag">${tag}</span></figure>
          <div class="team3__info">
            <h3 class="team3__name">${esc(m.name)}</h3>
            <p class="team3__role">${esc(m.role)}</p>
          </div>
        </li>`;
        }).join('')}
      </ul>
      <div class="team3__dots" aria-hidden="true">${g.members.map(() => '<span></span>').join('')}</div>
    </section>`).join('');

  const countEl = document.getElementById('teamCount');
  if (countEl) countEl.textContent = String(total);
  const groupsEl = document.getElementById('teamGroups');
  if (groupsEl) groupsEl.textContent = String(groups.length);

  /* ---------- Entrance: cards rise in as they reach the viewport ---------- */
  const cards = Array.from(root.querySelectorAll('.team3__card'));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io = null;
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('is-animated');
    io = new IntersectionObserver((entries) => {
      // On phones each team is a sideways swipe row; bring the whole row in together
      // so cards waiting off to the right aren't still hidden when swiped to.
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.parentElement.querySelectorAll('.team3__card').forEach((c) => { c.classList.add('is-in'); io.unobserve(c); });
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    cards.forEach((c) => io.observe(c));
  }

  /* ---------- Phones: keep each swipe row's dots in step ---------- */
  root.querySelectorAll('.team3__group').forEach((g) => {
    const row = g.querySelector('.team3__grid');
    const rowCards = Array.from(row.children);
    const dots = Array.from(g.querySelectorAll('.team3__dots span'));
    let ticking = false;
    const sync = () => {
      ticking = false;
      const max = row.scrollWidth - row.clientWidth;
      const step = (rowCards[1] ? rowCards[1].offsetLeft - rowCards[0].offsetLeft : 0) || 1;
      // at the far end the last card can't snap to the start, so treat "fully scrolled" as last
      const i = max > 0 && row.scrollLeft >= max - 2 ? rowCards.length - 1 : Math.round(row.scrollLeft / step);
      dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
    };
    row.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
    sync();
  });

  /* ---------- Filtering ---------- */
  const tabBtns = Array.from(tabsEl.querySelectorAll('.team3__tab'));
  const ink = tabsEl.querySelector('.team3__tab-ink');
  const sections = Array.from(root.querySelectorAll('.team3__group'));

  function moveInk(btn) {
    ink.style.width = btn.offsetWidth + 'px';
    ink.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  function select(btn, focus) {
    const f = btn.dataset.filter;
    tabBtns.forEach((b) => {
      const on = b === btn;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    if (focus) btn.focus();
    moveInk(btn);
    // keep the active pill visible when the tab bar scrolls sideways on phones
    if (tabsEl.scrollWidth > tabsEl.clientWidth) {
      tabsEl.scrollTo({ left: btn.offsetLeft - (tabsEl.clientWidth - btn.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
    root.classList.toggle('is-filtered', f !== 'all');
    sections.forEach((s) => {
      const show = f === 'all' || s.dataset.group === f;
      s.hidden = !show;
      if (show && !reduce) {
        s.querySelectorAll('.team3__card').forEach((c) => {
          c.classList.add('is-in');
          c.classList.remove('is-pop'); void c.offsetWidth; c.classList.add('is-pop');
        });
      }
    });
    // page height changed — let pinned/scroll-linked effects re-measure
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    // if the filter bar has scrolled off the top, bring it back so the new set is in view
    if (tabsEl.getBoundingClientRect().top < 0) {
      const smoother = window.ScrollSmoother && window.ScrollSmoother.get && window.ScrollSmoother.get();
      if (smoother) smoother.scrollTo(tabsEl, !reduce, 'top 100px');
      else window.scrollTo({ top: tabsEl.getBoundingClientRect().top + window.scrollY - 100, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  tabBtns.forEach((b, i) => {
    b.addEventListener('click', () => select(b, false));
    b.addEventListener('keydown', (e) => {
      let j = -1;
      if (e.key === 'ArrowRight') j = (i + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabBtns.length - 1;
      if (j > -1) { e.preventDefault(); select(tabBtns[j], true); }
    });
  });

  const syncInk = () => moveInk(tabBtns.find((b) => b.getAttribute('aria-selected') === 'true') || tabBtns[0]);
  syncInk();
  window.addEventListener('resize', syncInk, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncInk);
})();
