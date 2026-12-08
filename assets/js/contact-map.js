/*
  Contact — full-bleed map behind the contact card (Leaflet + OpenStreetMap
  tiles, inverted and tinted to the brand teal in style.css), plus the
  contact form.

  The map is only created once the section is within ~1 viewport of the
  screen, then "flies in" from a city-wide view to the office the first
  time it's actually on screen. It's a backdrop, not a map app: scroll-wheel
  zoom is off everywhere and one-finger dragging is off on touch so it never
  hijacks page scrolling (the "Get directions" chip hands off to Google Maps).

  The office pin is placed off-centre so the card never covers it: right of
  centre beside the card on desktop, in the band above the card on
  mobile/tablet (must match the 1024px breakpoint in style.css).

  The form opens WhatsApp with the message pre-filled (topic, message,
  email, optional phone) and/or emails it via G29Mail (Web3Forms), showing
  whether the email went through.
*/
(function () {
  // 50 Mango Tree Avenue, Accra. NEEDS INPUT: approximate coordinates for
  // Mango Tree Avenue (Asylum Down) — confirm the exact pin on a map.
  const OFFICE = [5.5690, -0.2070];
  const PHONE_WHATSAPP = '233549933727'; // wa.me format: no plus, no leading zero

  const sectionEl = document.getElementById('contact');
  const mapEl = document.getElementById('contactMap');
  const formEl = document.getElementById('contactForm');

  if (formEl) {
    // Picking a topic drops a starter message into the box. It only replaces the
    // box when it is empty or still holds an untouched starter, never the visitor's own words.
    const TEMPLATES = {
      'Buying': "I'm interested in buying a property in Accra.\n\nType of property: \nPreferred area: \nBudget: \nWhen I'd like to buy: ",
      'Renting': "I'm looking for a property to rent in Accra.\n\nType of property / bedrooms: \nPreferred area: \nMonthly budget: \nMove-in date: ",
      'Short stay': "I'd like to book a short stay in Accra.\n\nCheck-in date: \nCheck-out date: \nNumber of guests: \nPreferred area: ",
      'Facility management': "I'd like to talk about facility management for my property.\n\nType of property: \nLocation: \nServices needed (cleaning, maintenance, security, etc.): ",
      'Renovation': "I'm planning a renovation and would like a quote.\n\nProperty location: \nWhat needs doing: \nIdeal start date: \nBudget: ",
      'Something else': ''
    };
    const msgEl = formEl.querySelector('textarea[name="message"]');
    const isStarter = (v) => v.trim() === '' || Object.values(TEMPLATES).some((t) => t && v === t);
    const applyTemplate = () => {
      const picked = formEl.querySelector('input[name="topic"]:checked');
      if (!msgEl || !picked || !isStarter(msgEl.value)) return;
      msgEl.value = TEMPLATES[picked.value] || '';
    };
    formEl.querySelectorAll('input[name="topic"]').forEach((r) => r.addEventListener('change', applyTemplate));
    applyTemplate();

    const statusEl = document.getElementById('contactStatus');
    const setStatus = (state, html) => {
      if (!statusEl) return;
      statusEl.hidden = false;
      statusEl.dataset.state = state;
      statusEl.innerHTML = html;
    };

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      // Both buttons email the message; "Send via WhatsApp" also opens WhatsApp pre-filled.
      const viaWhatsApp = !(e.submitter && e.submitter.value === 'email');
      const data = new FormData(formEl);
      const topic = data.get('topic') ? String(data.get('topic')) : '';
      const phone = data.get('phone') ? String(data.get('phone')).trim() : '';
      const lines = [`Hello G29, my name is ${data.get('name')}.`];
      if (topic) lines.push(`Enquiry: ${topic}`);
      lines.push('', String(data.get('message')), '', `Email: ${data.get('email')}`);
      if (phone) lines.push(`Phone: ${phone}`);
      const mail = { name: String(data.get('name')), email: String(data.get('email')), message: String(data.get('message')) };
      if (topic) mail.topic = topic;
      if (phone) mail.phone = phone;

      // Open WhatsApp first, inside the click, so pop-up blockers allow it.
      if (viaWhatsApp) window.open(`https://wa.me/${PHONE_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');

      const buttons = formEl.querySelectorAll('button[type="submit"]');
      buttons.forEach((b) => { b.disabled = true; });
      setStatus('sending', 'Sending to our inbox&hellip;');

      const sent = window.G29Mail ? G29Mail.send(topic ? `Contact form enquiry: ${topic}` : 'Contact form enquiry', mail) : null;
      Promise.resolve(sent)
        .then((r) => (r && r.ok ? r.json() : null))
        .catch(() => null)
        .then((res) => {
          buttons.forEach((b) => { b.disabled = false; });
          if (res && res.success) {
            setStatus('ok', 'Thanks &mdash; your message has been emailed to our team. We&rsquo;ll reply within one business day.');
            formEl.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], textarea').forEach((f) => { f.value = ''; });
            applyTemplate();
          } else {
            const body = encodeURIComponent(lines.join('\n'));
            setStatus('error', `We couldn&rsquo;t send the email just now. <a href="mailto:info@g29consults.com?subject=${encodeURIComponent('Website enquiry')}&amp;body=${body}">Open it in your email app</a> instead${viaWhatsApp ? ', or finish sending on WhatsApp' : ''}.`);
          }
        });
    });
  }

  // Phones: the contact tiles and the office details are swipe rows (style.css) —
  // keep each row's dots in step with it.
  function swipeDots(rowId, dotsId) {
    const row = document.getElementById(rowId);
    const dotsEl = document.getElementById(dotsId);
    if (!row || !dotsEl) return;
    const tiles = Array.from(row.children);
    dotsEl.innerHTML = tiles.map(() => '<span></span>').join('');
    const dots = Array.from(dotsEl.children);
    let ticking = false;
    const sync = () => {
      ticking = false;
      const max = row.scrollWidth - row.clientWidth;
      const step = (tiles[1] ? tiles[1].offsetLeft - tiles[0].offsetLeft : 0) || 1;
      // at the far end the last tile can't snap to the start, so treat "fully scrolled" as last
      const i = max > 0 && row.scrollLeft >= max - 2 ? tiles.length - 1 : Math.round(row.scrollLeft / step);
      dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
    };
    row.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
    sync();
  }
  swipeDots('contactMethods', 'contactDots');
  swipeDots('contactDetails', 'contactDetailsDots');

  if (!mapEl || typeof L === 'undefined') return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compactMq = window.matchMedia('(max-width: 1024px)');
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const ZOOM = 15;

  let map = null;
  let flown = false;

  // Pixel offset that moves the office from the map's centre to where it
  // should sit on screen.
  function pinOffset() {
    if (mapEl.hasAttribute('data-pin-center')) return [0, 0];
    const w = mapEl.clientWidth;
    const h = mapEl.clientHeight;
    if (compactMq.matches) {
      // Pin in the middle of the band above the card (padding-top in
      // style.css is max(46svh, 340px)).
      const band = Math.max(window.innerHeight * 0.46, 340);
      return [0, h * 0.5 - band * 0.5];
    }
    return [-(w * 0.68 - w * 0.5), 0];
  }

  function centreFor(zoom) {
    const [dx, dy] = pinOffset();
    const point = map.project(OFFICE, zoom).add([dx, dy]);
    return map.unproject(point, zoom);
  }

  function createMap() {
    map = L.map(mapEl, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: false,
      dragging: !isTouch,
      tap: false,
      keyboard: false,
      zoomSnap: 0.25
    });

    // Standard OSM tiles (no API key); style.css inverts and tints them.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    L.marker(OFFICE, {
      keyboard: false,
      icon: L.divIcon({
        className: 'contact-pin',
        iconSize: [0, 0],
        html: `
          <span class="contact-pin__pulse"></span>
          <span class="contact-pin__pulse contact-pin__pulse--late"></span>
          <span class="contact-pin__dot"><img src="assets/images/g29-icon.png" alt=""></span>
          <span class="contact-pin__label"><strong>G29 Property Consults</strong>50 Mango Tree Avenue</span>
        `
      })
    }).addTo(map);

    // Start city-wide; flyIn() zooms to the office once it's on screen.
    const startZoom = reducedMotion ? ZOOM : 12;
    map.setView(OFFICE, startZoom, { animate: false });
    map.setView(centreFor(startZoom), startZoom, { animate: false });
    if (reducedMotion) flown = true;

    window.addEventListener('resize', () => {
      map.invalidateSize();
      if (flown) map.setView(centreFor(map.getZoom()), map.getZoom(), { animate: false });
    });
  }

  function flyIn() {
    flown = true;
    map.flyTo(centreFor(ZOOM), ZOOM, { duration: 2.4, easeLinearity: 0.2 });
  }

  // ScrollTrigger when available: it reads ScrollSmoother's real position
  // on desktop, where plain window scroll events fire before the smoothed
  // content has actually moved.
  if (typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top bottom+=100%',
      once: true,
      onEnter: () => { if (!map) createMap(); }
    });
    ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top 60%',
      once: true,
      onEnter: () => {
        if (!map) createMap();
        if (!flown) flyIn();
      }
    });
    return;
  }

  // Fallback: plain scroll/rect checks (see lazy-bg.js for why not IO).
  function check() {
    const r = sectionEl.getBoundingClientRect();
    const vh = window.innerHeight;
    if (!map && r.top < vh * 2 && r.bottom > -vh) createMap();
    if (map && !flown && r.top < vh * 0.6 && r.bottom > vh * 0.3) flyIn();
    if (map && flown) window.removeEventListener('scroll', check);
  }

  window.addEventListener('scroll', check, { passive: true });
  check();
})();
