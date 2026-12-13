(() => {
  const legacy = {"education":"about.html","projects":"work.html","project-focusflow":"work.html","case-study":"work.html","project-vision":"work.html","project-task":"work.html","video-demos":"work.html","project-train-chatbot":"work.html","project-cotton-detection":"work.html","focusflow-case":"work.html","about":"about.html","skills":"about.html","experience":"about.html","contact":"contact.html"};
  const forward = () => {
    const key = location.hash.slice(1);
    if (document.body.classList.contains('page-home') && Object.hasOwn(legacy, key))
      location.replace('/' + legacy[key] + '#' + key);
  };
  forward();
  addEventListener('hashchange', forward);
  const stage = document.querySelector('.space');
  const stack = document.querySelector('.stack');
  if (!stage || !stack) return;
  const canMove = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  stage.addEventListener('pointermove', e => {
    if (!canMove.matches) return;
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stack.style.setProperty('--rx', (-29 - 20 * y) + 'deg');
    stack.style.setProperty('--ry', (28 + 28 * x) + 'deg');
  });
  const reset = () => {
    stack.style.removeProperty('--rx'); stack.style.removeProperty('--ry');
  };
  stage.addEventListener('pointerleave', reset);
  canMove.addEventListener('change', reset);
})();
