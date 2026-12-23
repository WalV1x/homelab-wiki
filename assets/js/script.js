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

// Section en cours : celle qui croise le tiers supérieur de l'écran, ou Contact en bas de page.
const sections = [...document.querySelectorAll('main > section')];
const onLine = new Set();
let atEnd = false;
const mark = () => {
  let i = atEnd ? sections.length - 1 : sections.findLastIndex(s => onLine.has(s));
  if (i < 0) return;
  while (!links.some(a => a.hash === '#' + sections[i].id)) i--;
  links.forEach(a => a.hash === '#' + sections[i].id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
};
const spy = new IntersectionObserver(es => {
  es.forEach(e => e.isIntersecting ? onLine.add(e.target) : onLine.delete(e.target));
  mark();
}, { rootMargin: '-33% 0px -66% 0px' });
sections.forEach(s => spy.observe(s));
new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; mark(); }, { threshold: .9 }).observe(document.querySelector('footer'));

// Entrée unique des blocs sous l'écran ; ce qui est déjà visible ne bouge pas.
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const once = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); once.unobserve(e.target); }
  }), { rootMargin: '0px 0px -6% 0px' });
  const enter = (selector, name) => document.querySelectorAll(selector).forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add(name); once.observe(el); }
  });
  enter('main > section:not(.hero, .overview) > *', 'fade');
  enter('.ablock .bar', 'fill');
}

// Liens de section : l'adresse publique est copiée, même en local.
const toast = document.querySelector('.toast');
const base = document.querySelector('link[rel=canonical]').href;
let toastTimer;
document.querySelectorAll('main h2').forEach(h => {
  const wrap = document.createElement('div');
  const b = document.createElement('button');
  wrap.className = 'anchored';
  b.className = 'anchor';
  b.type = 'button';
  b.textContent = '#';
  b.setAttribute('aria-label', `Copier le lien vers « ${h.textContent} »`);
  h.replaceWith(wrap);
  wrap.append(h, b);
  b.addEventListener('click', async () => {
    toast.textContent = '';
    try {
      await navigator.clipboard.writeText(base + '#' + h.closest('section').id);
      toast.textContent = 'Copié';
    } catch { toast.textContent = 'Copie impossible'; }
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 1600);
  });
});

// Agrandissement : <dialog> gère Échap, le piège à focus et le retour du focus.
const box = document.createElement('dialog');
box.className = 'box';
box.innerHTML = '<button type="button" aria-label="Fermer l’agrandissement">Fermer</button><div tabindex="0"></div>';
document.body.append(box);
const [closeBtn, view] = box.children;
closeBtn.addEventListener('click', () => box.close());
box.addEventListener('click', e => { if (e.target === box) box.close(); });
const zoomable = (els, label, isSchema) => {
  const b = document.createElement('button');
  b.className = 'zoom';
  b.type = 'button';
  b.setAttribute('aria-label', 'Agrandir : ' + label);
  els[0].before(b);
  b.append(...els);
  b.addEventListener('click', () => {
    const src = els.find(el => el.getBoundingClientRect().width);
    const copy = src.cloneNode(true);
    if (!isSchema) copy.style.width = `max(${src.naturalWidth}px, min(96vw - 34px, ${src.naturalWidth * 1.5}px))`;
    view.className = isSchema ? 'schema' : '';
    view.setAttribute('role', 'region');
    view.setAttribute('aria-label', label);
    view.replaceChildren(copy);
    box.setAttribute('aria-label', label);
    box.showModal();
    view.scrollTo(0, 0);
  });
};
zoomable([...document.querySelectorAll('.schema .wide, .schema .tall')], 'schéma d’architecture réseau', true);
document.querySelectorAll('.scroll').forEach(d => {
  d.removeAttribute('tabindex');
  zoomable([d.firstElementChild], d.firstElementChild.alt);
});

// Tableau des services : le chemin survolé ressort dans le schéma large.
const wide = document.querySelector('.schema .wide');
const parts = [...wide.querySelectorAll('[data-p]')];
const body = document.querySelector('.services tbody');
const light = paths => {
  wide.classList.toggle('dim', paths.length > 0);
  parts.forEach(el => el.classList.toggle('on', el.dataset.p.split(' ').some(p => paths.includes(p))));
};
body.addEventListener('pointerover', e => {
  const badge = e.target.closest('.acc');
  const badges = badge ? [badge] : [...e.target.closest('tr').querySelectorAll('.acc')];
  light(badges.flatMap(b => b.dataset.p.split(' ')));
});
body.addEventListener('pointerleave', () => light([]));
