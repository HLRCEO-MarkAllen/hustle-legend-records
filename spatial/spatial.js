(() => {
  'use strict';
  const sections = [...document.querySelectorAll('.act')];
  const nav = [...document.querySelectorAll('[data-act-link]')];
  const updateNav = () => {
    const marker = Math.min(240, innerHeight * .36);
    let active = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) active = section.id;
    }
    nav.forEach(link => {
      if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateNav(); ticking = false; });
  };
  addEventListener('scroll', onScroll, {passive: true});
  addEventListener('resize', onScroll, {passive: true});
  updateNav();
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }, {threshold: 0.08});
    sections.forEach(section => observer.observe(section));
  }
  const buttons = [...document.querySelectorAll('[data-theme]')];
  const items = [...document.querySelectorAll('[data-tags]')];
  const status = document.querySelector('#theme-status');
  const selectTheme = theme => {
    if (!buttons.some(button => button.dataset.theme === theme)) return;
    let count = 0;
    for (const item of items) {
      const match = theme !== 'all' && item.dataset.tags.split(' ').includes(theme);
      item.classList.toggle('is-match', match);
      item.classList.toggle('is-dim', theme !== 'all' && !match);
      if (match && item.classList.contains('evidence-card')) count++;
    }
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === theme)));
    status.textContent = theme === 'all' ? 'All twenty tracks shown.' : count + ' tracks connected by ' + theme + '. Every track remains available.';
  };
  document.querySelector('#theme-controls').hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => selectTheme(button.dataset.theme)));
  const viewport = document.querySelector('.map-viewport');
  const reset = document.querySelector('#map-reset');
  reset.hidden = false;
  reset.addEventListener('click', () => viewport.scrollTo({top: 0,left: 0,behavior: motion ? 'smooth' : 'auto'}));
  // Preserve browser-native fragment navigation and focus. No drag handlers hijack normal page scroll.
  for (const pin of document.querySelectorAll('.map-pin')) {
    pin.addEventListener('click', () => {
      const target = document.getElementById(pin.hash.slice(1));
      if (target) target.focus({preventScroll: true});
    });
  }
})();
