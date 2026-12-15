(() => {
  if (typeof IntersectionObserver !== 'function') return;
  const threads = [...document.querySelectorAll('.case-artists-mark-allen [data-ma-thread]')];
  if (!threads.length) return;
  const watcher = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('ma-is-drawn');
      observer.unobserve(entry.target);
    }
  }, {threshold: .18});
  threads.forEach(thread => {
    thread.classList.add('ma-can-draw');
    watcher.observe(thread);
  });
})();
