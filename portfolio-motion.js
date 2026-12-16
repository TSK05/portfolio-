(() => {
  const legacy = {"education":"about.html","projects":"work.html","project-focusflow":"work.html","case-study":"work.html","project-vision":"work.html","project-task":"work.html","video-demos":"work.html","project-train-chatbot":"work.html","project-cotton-detection":"work.html","focusflow-case":"work.html","about":"about.html","skills":"about.html","experience":"about.html","contact":"contact.html"};
  const forward = () => {
    const key = location.hash.slice(1);
    if (document.body.classList.contains('page-home') && Object.hasOwn(legacy, key) && !document.getElementById(key))
      location.replace('/' + legacy[key] + '#' + key);
  };
  forward();
  addEventListener('hashchange', forward);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduced.matches) entry.target.animate(
          [{opacity:0.45,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],
          {duration:460,easing:'cubic-bezier(.2,.75,.25,1)'}
        );
      }
    }, {threshold:0.12});
    document.querySelectorAll('.skilltile,.casepanel,.demo-card,.feature').forEach(el=>observer.observe(el));
    reduced.addEventListener('change',()=>{if(reduced.matches)observer.disconnect()});
  }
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
