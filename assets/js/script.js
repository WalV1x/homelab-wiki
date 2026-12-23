const rail = document.querySelector('.rail');
const btn = rail.querySelector('.menu-btn');
const links = [...rail.querySelectorAll('nav a')];

const setMenu = open => {
  rail.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open);
  btn.textContent = open ? 'Fermer' : 'Menu';
};
document.documentElement.classList.add('js');
btn.hidden = false;
btn.addEventListener('click', () => setMenu(!rail.classList.contains('open')));
rail.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', e => { if (!rail.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && rail.classList.contains('open')) { setMenu(false); btn.focus(); }
});

// Section en cours : la dernière dont le haut a passé le tiers supérieur de l'écran.
const targets = links.map(a => document.querySelector(a.hash));
let queued = false;
const spy = () => {
  queued = false;
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  let i = atEnd ? targets.length - 1 : targets.findLastIndex(t => t.getBoundingClientRect().top <= innerHeight / 3);
  links.forEach((a, n) => n === Math.max(i, 0) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
addEventListener('resize', spy);
spy();
