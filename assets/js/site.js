(() => {
  const header = document.querySelector('.mast');
  const toggle = header.querySelector('.menu-toggle');
  const nav = header.querySelector('nav');
  const here = window.location.pathname.replace(/index\.html$/, '');
  header.querySelectorAll('a').forEach(a => {
    if (!a.classList.contains('brand') && a.pathname === here && !a.hash) a.setAttribute('aria-current','page');
  });
  toggle.hidden = false;
  header.classList.add('ready');
  const menu = open => {
    header.classList.toggle('expanded', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => {
    const open = !header.classList.contains('expanded');
    menu(open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('expanded')) {
      menu(false);
      toggle.focus();
    }
  });
  ['click','focusin'].forEach(ev => document.addEventListener(ev, e => {
    if (!header.contains(e.target)) menu(false);
  }));
  nav.addEventListener('click', () => menu(false));
  const filter = document.querySelector('.project-filter');
  if (filter) {
    const cards = [...document.querySelectorAll('.feature-card')];
    filter.hidden=false;
    filter.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
      const selection=button.dataset.filter;
      filter.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      cards.forEach(c=>c.hidden=selection!=='all' && !c.dataset.category.split(' ').includes(selection));
      filter.querySelector('span').textContent=cards.filter(c=>!c.hidden).length+' projects';
    }));
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window) || reduce.matches) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    observer.unobserve(el);
    if (reduce.matches || !el.animate) return;
    if (el.dataset.count) {
      const end = Number(el.dataset.count);
      const start = performance.now();
      function frame(now) {
        const p = Math.max(0,Math.min(1,(now-start)/800));
        el.textContent = Math.round(end*(1-(1-p)**3));
        if (p<1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    } else {
      el.animate([{transform:'translateY(12px)',opacity:.4},{transform:'none',opacity:1}],{duration:440,easing:'ease-out'});
    }
  }),{rootMargin:'0px 0px -3% 0px'});
  document.querySelectorAll('[data-count],.feature-card,.section-title,.journey-item,.resource-tile,.pillar').forEach(el => {
    if (el.dataset.count || el.getBoundingClientRect().top > innerHeight) observer.observe(el);
  });
})();
