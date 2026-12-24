/* HLR Nav Six — pill morph, circle reveal, side drawer, chamfered panel,
   curtain menu, search drop. Header navigation only; no-JS keeps the
   existing menus untouched. */
(() => {
  if (window.__hlrNavSix) return;
  const header = document.querySelector('.hlr-shell-head') ||
    document.querySelector('header');
  if (!header) return;
  window.__hlrNavSix = true;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = [
    ['Home', '/'], ['Music — Born 2 Be A Legend', '/tracks/'],
    ['Mark Allen — Artist', '/artists/mark-allen/'], ['Artists', '/artists/'],
    ['Meet the Team', '/team/'], ['HLR Radio', '/radio/'],
    ['INVERTED TIME Podcast', '/podcast/'], ['Shop / Merch', '/merch/'],
    ['Buy the Album — $9.99', '/buy/'], ['Press', '/press/'],
    ['Licensing', '/licensing/'], ['Contact', '/contact/'],
    ['About the Label', '/about/'], ['Lyrics', '/lyrics/'],
    ['Start Here', '/start/']
  ];
  const TRACKS = [
    '5 Years Later…|5-years-later', 'Karma|karma', 'Rare Breed|rare-breed',
    'Hood Fam feat. Alina|hood-fam', 'Blacked Out Memories|blacked-out-memories',
    'Bite My Tongue|bite-my-tongue', 'Got a Problem feat. Scumbag Rick|got-a-problem',
    'Deja Vu|deja-vu', 'Loser|loser', 'King Cobra|king-cobra',
    'Kiss My Ass feat. Ill Will|kiss-my-ass', 'All Alone|all-alone',
    'Rowdy|rowdy', 'Started This War feat. Nick Nasty|started-this-war',
    'Told U feat. Torown|told-u', 'My Angel|my-angel', 'Dreams|dreams',
    'Who I Am|who-i-am', 'Truth Bomb|truth-bomb', 'S.O.S.|sos'
  ].map(s => { const [t, slug] = s.split('|'); return [t, '/songs/' + slug + '/']; });
  const INDEX = [
    ...PAGES.map(([title, href]) => ({ title, href, kind: 'Page' })),
    ...TRACKS.map(([title, href]) => ({ title, href, kind: 'Track' }))
  ];

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ---------- 1 · Pill morph ---------- */
  document.querySelectorAll('.hlr-shell-nav, header .nav.desk').forEach(nav => {
    const pill = el('span', 'hlr-nav6-pill');
    pill.setAttribute('aria-hidden', 'true');
    nav.prepend(pill);
    const links = [...nav.querySelectorAll(':scope > a, :scope > details > summary')];
    const move = target => {
      if (!target) { pill.classList.remove('is-on'); return; }
      const nr = nav.getBoundingClientRect(), r = target.getBoundingClientRect();
      pill.style.width = r.width + 'px';
      pill.style.transform = `translate(${r.left - nr.left}px,-50%)`;
      pill.classList.add('is-on');
    };
    const active = () => nav.querySelector('[aria-current="page"]');
    links.forEach(l => {
      l.addEventListener('pointerenter', () => move(l));
      l.addEventListener('focus', () => move(l));
    });
    nav.addEventListener('pointerleave', () => move(active()));
    nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) move(active()); });
    window.addEventListener('resize', () => move(active()));
    requestAnimationFrame(() => move(active()));
  });

  /* ---------- Drawer links from existing header nav (deduped) ---------- */
  const seen = new Set(), drawerLinks = [];
  header.querySelectorAll('nav a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto:')) return;
    const path = href.split('?')[0];
    if (seen.has(path)) return;
    seen.add(path);
    drawerLinks.push({ label: a.textContent.trim() || path, href, current: a.getAttribute('aria-current') });
  });
  [['HLR Radio', '/radio/'], ['Shop', '/merch/'], ['Contact', '/contact/']].forEach(([label, href]) => {
    if (!seen.has(href)) drawerLinks.push({ label, href });
  });

  /* ---------- 2+3+5 · Circle reveal / curtain / side drawer ---------- */
  const overlay = el('div', 'hlr-nav6-overlay');
  overlay.innerHTML =
    '<div class="hlr-nav6-backdrop"></div><div class="hlr-nav6-curtain" aria-hidden="true"></div>' +
    '<aside class="hlr-nav6-drawer" role="dialog" aria-modal="true" aria-label="Site menu">' +
    '<div class="hlr-nav6-drawer-head"><span class="hlr-nav6-drawer-eyebrow">Hustle Legend Records</span>' +
    '<button type="button" class="hlr-nav6-btn" data-n6-close aria-label="Close menu">' +
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
    '<nav aria-label="Menu"></nav>' +
    '<p class="hlr-nav6-drawer-foot"><strong>Born 2 Be A Legend</strong> — twenty tracks, five years in the making.</p></aside>';
  const drawerNav = overlay.querySelector('nav');
  drawerLinks.forEach(({ label, href, current }, i) => {
    const a = el('a', null, '');
    a.href = href; a.textContent = label;
    if (current) a.setAttribute('aria-current', current);
    if (!reduced.matches) a.style.transitionDelay = (0.08 + i * 0.045) + 's';
    drawerNav.appendChild(a);
  });
  document.body.appendChild(overlay);

  /* ---------- 6 · Search drop ---------- */
  const search = el('div', 'hlr-nav6-search');
  search.innerHTML =
    '<div class="hlr-nav6-search-panel" role="dialog" aria-modal="true" aria-label="Search the site">' +
    '<label class="hlr-nav6-search-label" for="hlr-nav6-q">Search Hustle Legend Records</label>' +
    '<div class="hlr-nav6-search-row">' +
    '<input id="hlr-nav6-q" type="search" autocomplete="off" placeholder="Pages and tracks — try “Karma”" ' +
    'role="combobox" aria-expanded="true" aria-controls="hlr-nav6-results" aria-activedescendant="">' +
    '<button type="button" class="hlr-nav6-btn" data-n6-close aria-label="Close search">' +
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
    '<ul class="hlr-nav6-results" id="hlr-nav6-results" role="listbox" aria-label="Search results"></ul>' +
    '<p class="hlr-nav6-search-hint">↑ ↓ to move · Enter to open · Esc to close · Press / anywhere to search</p></div>';
  document.body.appendChild(search);
  const input = search.querySelector('input');
  const results = search.querySelector('.hlr-nav6-results');
  let activeIdx = -1, current = [];

  function renderResults(q) {
    const query = norm(q.trim());
    current = (query
      ? INDEX.filter(i => norm(i.title).includes(query))
      : INDEX.slice(0, 8)).slice(0, 10);
    activeIdx = current.length ? 0 : -1;
    results.innerHTML = current.length
      ? current.map((i, n) =>
          `<li role="option" id="hlr-nav6-opt-${n}" aria-selected="${n === activeIdx}">` +
          `<a href="${i.href}" class="${n === activeIdx ? 'is-active' : ''}" tabindex="-1">` +
          `<span></span><span class="hlr-nav6-kind">${i.kind}</span></a></li>`).join('')
      : '<li class="hlr-nav6-empty">No match — try a track title or “radio”, “shop”, “press”.</li>';
    [...results.querySelectorAll('a')].forEach((a, n) => { a.firstChild.textContent = current[n].title; });
    input.setAttribute('aria-activedescendant', activeIdx >= 0 ? 'hlr-nav6-opt-' + activeIdx : '');
  }
  function setActive(n) {
    if (!current.length) return;
    activeIdx = (n + current.length) % current.length;
    [...results.children].forEach((li, i) => {
      li.setAttribute('aria-selected', String(i === activeIdx));
      const a = li.querySelector('a');
      if (a) { a.classList.toggle('is-active', i === activeIdx); if (i === activeIdx) a.scrollIntoView({ block: 'nearest' }); }
    });
    input.setAttribute('aria-activedescendant', 'hlr-nav6-opt-' + activeIdx);
  }
  input.addEventListener('input', () => renderResults(input.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIdx + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIdx - 1); }
    else if (e.key === 'Enter' && activeIdx >= 0) { e.preventDefault(); location.href = current[activeIdx].href; }
  });

  /* ---------- Open / close plumbing ---------- */
  let lastFocus = null, openPanel = null;
  const menuBtns = [], searchBtns = [];
  function setExpanded() {
    menuBtns.forEach(b => b.setAttribute('aria-expanded', String(openPanel === overlay)));
    searchBtns.forEach(b => b.setAttribute('aria-expanded', String(openPanel === search)));
  }
  function open(panel, fromBtn) {
    if (openPanel === panel) return close();
    close(true);
    lastFocus = fromBtn || document.activeElement;
    openPanel = panel;
    if (panel === overlay && fromBtn) {
      const r = fromBtn.getBoundingClientRect();
      overlay.style.setProperty('--n6-x', (r.left + r.width / 2) + 'px');
      overlay.style.setProperty('--n6-y', (r.top + r.height / 2) + 'px');
    }
    panel.classList.add('is-open');
    document.body.classList.add('hlr-nav6-lock');
    setExpanded();
    const target = panel === search ? input : panel.querySelector('[data-n6-close]');
    if (panel === search) renderResults(input.value);
    requestAnimationFrame(() => target && target.focus());
  }
  function close(keepFocus) {
    if (!openPanel) return;
    openPanel.classList.remove('is-open');
    openPanel = null;
    document.body.classList.remove('hlr-nav6-lock');
    setExpanded();
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  overlay.querySelector('.hlr-nav6-backdrop').addEventListener('click', () => close());
  document.querySelectorAll('[data-n6-close]').forEach(b => b.addEventListener('click', () => close()));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && openPanel) { e.preventDefault(); close(); return; }
    if (e.key === '/' && !openPanel && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) &&
        !document.activeElement.isContentEditable) {
      e.preventDefault(); open(search, searchBtns[0]);
    }
    if (e.key === 'Tab' && openPanel) {
      const focusables = [...openPanel.querySelectorAll('a[href],button,input')]
        .filter(n => n.offsetParent !== null && n.tabIndex >= 0);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Buttons in the header ---------- */
  const searchBtn = el('button', 'hlr-nav6-btn',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
    '<span class="hlr-nav6-btn-text">Search</span>');
  searchBtn.type = 'button';
  searchBtn.setAttribute('aria-label', 'Search the site');
  searchBtn.setAttribute('aria-expanded', 'false');
  searchBtn.setAttribute('aria-haspopup', 'dialog');
  searchBtn.addEventListener('click', () => open(search, searchBtn));
  searchBtns.push(searchBtn);

  const shellNav = header.querySelector('.hlr-shell-nav');
  const homeToggle = header.querySelector('#menu-toggle');
  if (shellNav) {
    const menuBtn = el('button', 'hlr-nav6-btn',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>' +
      '<span class="hlr-nav6-btn-text">Menu</span>');
    menuBtn.type = 'button';
    menuBtn.setAttribute('aria-label', 'Open menu');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-haspopup', 'dialog');
    menuBtn.addEventListener('click', () => open(overlay, menuBtn));
    menuBtns.push(menuBtn);
    const actions = el('span', 'hlr-nav6-actions');
    actions.append(searchBtn, menuBtn);
    shellNav.appendChild(actions);
  } else if (homeToggle) {
    /* Homepage: existing hamburger opens the drawer; search sits beside it. */
    menuBtns.push(homeToggle);
    homeToggle.setAttribute('aria-haspopup', 'dialog');
    homeToggle.addEventListener('click', e => {
      e.preventDefault(); e.stopImmediatePropagation();
      open(overlay, homeToggle);
    }, true);
    const actions = el('span', 'hlr-nav6-actions');
    actions.appendChild(searchBtn);
    const rightCluster = header.querySelector(':scope > div > div:last-of-type');
    if (rightCluster) rightCluster.appendChild(actions); else homeToggle.after(actions);
  }
})();

/* Footer Six — reveal, peeking, lift-off, spinning record, curtain, slide-over.
   Decorative only; content is never hidden without JS + IntersectionObserver. */
(() => {
  const foot = document.querySelector('.hlr-shell-foot');
  if (!foot || foot.dataset.hlrFoot6) return;
  foot.dataset.hlrFoot6 = '1';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const peek = document.createElement('div');
  peek.className = 'hlr-foot6-peek'; peek.setAttribute('aria-hidden', 'true'); peek.textContent = 'HLR';
  foot.prepend(peek);
  const sig = foot.querySelector('.hlr-foot-signature');
  if (sig) {
    const record = document.createElement('div');
    record.className = 'hlr-foot6-record'; record.setAttribute('aria-hidden', 'true');
    sig.prepend(record);
  }
  const bottom = foot.querySelector('.hlr-foot-bottom');
  if (bottom) {
    const top = document.createElement('button');
    top.type = 'button'; top.className = 'hlr-foot6-top';
    top.innerHTML = 'Back to top <span aria-hidden="true">↑</span>';
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
    bottom.appendChild(top);
  }
  if (reduced || !('IntersectionObserver' in window)) { foot.classList.add('hlr-foot6-in'); return; }
  const cl = document.createElement('div'); cl.className = 'hlr-foot6-curtain hlr-foot6-curtain-l'; cl.setAttribute('aria-hidden', 'true');
  const cr = document.createElement('div'); cr.className = 'hlr-foot6-curtain hlr-foot6-curtain-r'; cr.setAttribute('aria-hidden', 'true');
  foot.append(cl, cr);
  foot.classList.add('hlr-foot6-init');
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { foot.classList.add('hlr-foot6-in'); io.disconnect(); }
  }, { threshold: 0.12 });
  io.observe(foot);
  /* Safety: never leave content covered if observer misfires. */
  setTimeout(() => foot.classList.add('hlr-foot6-in'), 6000);
})();

/* Effects Nine — clip-path, click physics, cursor reveal, particle vortex,
   cursor repel, image sequence, spring physics, 3D product flip, 3D hover tilt.
   Pointer-fine + motion-safe gated; touch/reduced-motion get static page. */
(() => {
  if (window.__hlrFxNine) return; window.__hlrFxNine = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const hero = document.querySelector('.hero, .mast, main section');

  /* clip-path reveal on chapters/sections */
  if (!reduced && 'IntersectionObserver' in window) {
    const targets = [...document.querySelectorAll('article.chapter, main .section, .case-panel')].slice(0, 14);
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('hlr-fx-clip-in'); io.unobserve(e.target); }
    }), { threshold: 0.08 });
    targets.forEach(t => { t.classList.add('hlr-fx-clip-init'); io.observe(t); });
    setTimeout(() => targets.forEach(t => t.classList.add('hlr-fx-clip-in')), 5000);
  }

  /* click physics: spring press on buttons/buy + small gold burst (pointer only) */
  document.querySelectorAll('a.buy, .btn, button').forEach(b => b.classList.add('hlr-fx-press'));
  if (fine && !reduced) document.addEventListener('pointerdown', e => {
    if (!e.target.closest('a,button')) return;
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('span'); p.className = 'hlr-fx-burst';
      p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px';
      document.body.appendChild(p);
      const a = (i / 8) * Math.PI * 2, d = 34 + Math.random() * 26;
      p.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d - 3}px,${Math.sin(a) * d - 3}px) scale(.2)`, opacity: 0 }
      ], { duration: 520, easing: 'cubic-bezier(.2,1.4,.3,1)' }).onfinish = () => p.remove();
    }
  });

  /* cursor reveal + particle vortex + cursor repel (hero, desktop only) */
  if (hero && fine && !reduced) {
    hero.classList.add('hlr-fx-hero');
    const canvas = document.createElement('canvas');
    canvas.className = 'hlr-fx-vortex'; canvas.setAttribute('aria-hidden', 'true');
    hero.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, raf = 0, running = false, mx = -9999, my = -9999;
    const N = 64, parts = Array.from({ length: N }, (_, i) => ({
      a: (i / N) * Math.PI * 2, r: 40 + Math.random() * 260,
      s: 0.0016 + Math.random() * 0.0032, z: 0.6 + Math.random() * 1.7, ox: 0, oy: 0
    }));
    const resize = () => {
      const r = hero.getBoundingClientRect();
      W = canvas.width = Math.min(1200, Math.round(r.width));
      H = canvas.height = Math.min(800, Math.round(r.height));
    };
    resize(); addEventListener('resize', resize);
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) * (W / r.width); my = (e.clientY - r.top) * (H / r.height);
      hero.style.setProperty('--fx-x', ((e.clientX - r.left) / r.width * 100) + '%');
      hero.style.setProperty('--fx-y', ((e.clientY - r.top) / r.height * 100) + '%');
      hero.classList.add('hlr-fx-cursor');
    });
    hero.addEventListener('pointerleave', () => { mx = my = -9999; hero.classList.remove('hlr-fx-cursor'); });
    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      const cx = W * 0.72, cy = H * 0.42;
      for (const p of parts) {
        p.a += p.s;
        let x = cx + Math.cos(p.a) * p.r, y = cy + Math.sin(p.a) * p.r * 0.62;
        const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) { const d = Math.sqrt(d2) || 1, f = (130 - d) / 130 * 42; p.ox += dx / d * f * 0.14; p.oy += dy / d * f * 0.14; }
        p.ox *= 0.90; p.oy *= 0.90; /* spring return */
        ctx.beginPath(); ctx.arc(x + p.ox, y + p.oy, p.z, 0, 7);
        ctx.fillStyle = 'rgba(231,184,78,.75)'; ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(es => {
      const vis = es.some(e => e.isIntersecting);
      if (vis && !running) { running = true; tick(); }
      if (!vis) { running = false; cancelAnimationFrame(raf); }
    }).observe(hero);
  }

  /* 3D hover tilt with spring return on cards */
  if (fine && !reduced) {
    document.querySelectorAll('.card, .collections a, .hlr-foot-groups section').forEach(card => {
      card.classList.add('hlr-fx-tilt');
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - .5) * -7;
        const ry = ((e.clientX - r.left) / r.width - .5) * 7;
        card.classList.remove('hlr-fx-spring');
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.classList.add('hlr-fx-spring'); card.style.transform = '';
      });
    });
  }

  /* 3D product flip: homepage album cover (click / Enter / Space) */
  const cover = document.querySelector('.hero-press-cover');
  if (cover && !cover.dataset.hlrFxFlip) {
    cover.dataset.hlrFxFlip = '1';
    cover.classList.add('hlr-fx-flip');
    cover.setAttribute('role', 'button'); cover.setAttribute('tabindex', '0');
    cover.setAttribute('aria-pressed', 'false');
    cover.setAttribute('aria-label', 'Flip the Born 2 Be A Legend album cover');
    const inner = document.createElement('div'); inner.className = 'hlr-fx-flip-inner';
    const front = document.createElement('div'); front.className = 'hlr-fx-flip-front';
    while (cover.firstChild) front.appendChild(cover.firstChild);
    const back = document.createElement('div'); back.className = 'hlr-fx-flip-back';
    back.innerHTML = '<strong>Born 2 Be A Legend</strong><span>Twenty tracks. Five years in the making.<br>Instrumental version — December 31, 2026.</span><span>Tap to flip back</span>';
    inner.append(front, back); cover.appendChild(inner);
    const flip = () => {
      const on = cover.classList.toggle('is-flipped');
      cover.setAttribute('aria-pressed', String(on));
    };
    cover.addEventListener('click', flip);
    cover.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });

    /* image sequence: era frames advance with scroll through the hero */
    const seq = document.createElement('div');
    seq.className = 'hlr-fx-seq'; seq.setAttribute('aria-hidden', 'true');
    ['/assets/hlr-lyric-home/are-you-listening-2020.jpg',
     '/assets/hlr-missing-years/cover-thumb.webp',
     '/assets/hlr-lyric-home/hlr-come-up-team-2026.webp'].forEach(src => {
      const f = document.createElement('figure');
      const img = document.createElement('img'); img.src = src; img.alt = ''; img.loading = 'lazy';
      f.appendChild(img); seq.appendChild(f);
    });
    cover.after(seq);
    const frames = [...seq.children];
    const setFrame = () => {
      const r = seq.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9)));
      const idx = Math.min(frames.length - 1, Math.floor(p * frames.length));
      frames.forEach((f, i) => f.classList.toggle('is-on', i === idx));
      seq.dataset.frame = String(idx);
    };
    if (reduced) { frames.forEach(f => f.classList.add('is-on')); seq.dataset.frame = 'all'; }
    else { addEventListener('scroll', setFrame, { passive: true }); setFrame(); }
  }
})();
