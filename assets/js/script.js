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

// Filtres du tableau des services, par mode d'accès
const filters = document.querySelector('.filters');
const rows = [...document.querySelectorAll('.services tbody tr')];
filters.hidden = false;
filters.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const keys = b.dataset.f.split(' ');
  rows.forEach(r => { r.hidden = b.dataset.f !== '' && ![...r.querySelectorAll('.acc')].some(a => a.dataset.p.split(' ').some(p => keys.includes(p))); });
  filters.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  filters.querySelector('[role=status]').textContent = `${rows.filter(r => !r.hidden).length} services affichés sur ${rows.length}`;
});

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

  // Filtre DNS : 36 requêtes arrivent une fois, 6 s'arrêtent sur la barrière (17 %).
  const sieve = document.querySelector('.sieve svg');
  if (sieve.getBoundingClientRect().top > innerHeight) {
    sieve.classList.add('wait');
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      sieve.classList.remove('wait');
      // Les places du fond se remplissent d'abord ; un point bloqué arrive tous les six.
      const passed = [...sieve.querySelectorAll('.ok circle')].sort((a, b) => b.cx.baseVal.value - a.cx.baseVal.value);
      const order = [...sieve.querySelectorAll('.ko circle')].flatMap((c, i) => [...passed.slice(5 * i, 5 * i + 3), c, ...passed.slice(5 * i + 3, 5 * i + 5)]);
      order.forEach((c, i) => c.animate(
        [{ transform: `translateX(${4 - c.cx.baseVal.value}px)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1 }],
        { duration: 900, delay: i * 60, easing: 'ease-out', fill: 'backwards' }));
    }, { threshold: .9 }).observe(sieve);
  }

  // Schéma : des points circulent sur les liaisons, tant que le schéma est à l'écran et sans pause demandée.
  const schema = document.querySelector('.schema');
  const live = new IntersectionObserver(([e]) => schema.classList.toggle('live', e.isIntersecting));
  live.observe(schema);
  schema.querySelectorAll('.e > path').forEach(path => {
    const flow = path.cloneNode();
    flow.classList.add('flow');
    path.after(flow);
  });
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'pause';
  const setPause = on => {
    schema.classList.toggle('paused', on);
    pause.textContent = on ? 'Reprendre l’animation' : 'Mettre en pause';
  };
  setPause(false);
  pause.addEventListener('click', () => setPause(!schema.classList.contains('paused')));
  schema.querySelector('.legend').append(pause);

  // Favicon : le L devient trois serveurs dont les voyants s'allument, puis se reforme.
  // Joué au chargement, au retour sur l'onglet, puis toutes les 8 secondes.
  const icon = document.querySelector('link[type="image/svg+xml"]');
  const still = icon.href;
  const bar = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
  const rack = t => {
    const k = Math.min(1, t / .18, (1 - t) / .2);
    const a = k * k * (3 - 2 * k); // 0 : le L, 1 : les trois serveurs
    const servers = bar(7, 21, 18, 5) + bar(7, 6 + 15 * a, 5, 20 - 15 * a) + bar(7, 6, 18 * a, 5) + bar(7, 13.5, 18 * a, 5);
    const lights = bar(18 + 3.5 * a, 9 - 2 * a, 7 - 4 * a, 7 - 4 * a) + (t > .38 && t < .82 ? bar(21.5, 14.5, 3, 3) : '') + (t > .54 && t < .86 ? bar(21.5, 22, 3, 3) : '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1A2027"/><path fill="#E9EDF2" d="${servers}"/><path fill="#F0A868" d="${lights}"/></svg>`;
  };
  let playing = false;
  const playIcon = () => {
    if (playing || document.hidden) return;
    playing = true;
    let i = 0;
    const timer = setInterval(() => {
      if (++i === 30) { clearInterval(timer); playing = false; icon.href = still; return; }
      icon.href = 'data:image/svg+xml,' + encodeURIComponent(rack(i / 30));
    }, 80);
  };
  playIcon();
  setInterval(playIcon, 8000);
  document.addEventListener('visibilitychange', playIcon);

  // Progression de lecture, sans les animations liées au défilement
  if (!CSS.supports('animation-timeline: scroll()')) {
    const bar = document.querySelector('.progress');
    const read = () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; };
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', read);
    read();
  }

  // Recliquer sur l'ancre déjà active rejoue le liseré.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) document.querySelector(a.hash).getAnimations({ subtree: true })
      .filter(x => x.animationName === 'flash').forEach(x => { x.cancel(); x.play(); });
  });
}

// Infobulles : au survol, au focus et au toucher ; Échap les ferme.
let tip, tipTimer;
const hideTip = () => { clearTimeout(tipTimer); if (tip) tip.hidden = true; };
const leaveTip = () => { clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 120); };
const showTip = el => {
  hideTip();
  tip = document.getElementById('tip-' + el.dataset.tip);
  tip.hidden = false;
  const r = el.getBoundingClientRect();
  const above = r.top - tip.offsetHeight - 6;
  tip.style.left = Math.max(12, Math.min(r.left, document.documentElement.clientWidth - tip.offsetWidth - 12)) + scrollX + 'px';
  tip.style.top = (above > 76 ? above : r.bottom + 6) + scrollY + 'px';
};
document.querySelectorAll('[data-tip]').forEach(el => {
  el.tabIndex = 0;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-describedby', 'tip-' + el.dataset.tip);
  el.addEventListener('pointerenter', () => showTip(el));
  el.addEventListener('pointerleave', leaveTip);
  el.addEventListener('focus', () => showTip(el));
  el.addEventListener('blur', hideTip);
});
document.querySelectorAll('.tip').forEach(t => {
  t.addEventListener('pointerenter', () => clearTimeout(tipTimer));
  t.addEventListener('pointerleave', leaveTip);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });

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
document.querySelectorAll('.scroll').forEach(d => {
  const img = d.firstElementChild;
  const b = document.createElement('button');
  d.removeAttribute('tabindex');
  b.className = 'zoom';
  b.type = 'button';
  b.setAttribute('aria-label', 'Agrandir : ' + img.alt);
  img.before(b);
  b.append(img);
  b.addEventListener('click', () => {
    const copy = img.cloneNode();
    copy.style.width = `max(${img.naturalWidth}px, min(96vw - 34px, ${img.naturalWidth * 1.5}px))`;
    view.setAttribute('role', 'region');
    view.setAttribute('aria-label', img.alt);
    view.replaceChildren(copy);
    box.setAttribute('aria-label', img.alt);
    box.showModal();
    view.scrollTo(0, 0);
  });
});

// Un chemin ressort au survol du schéma, de sa légende ou du tableau des services. Un clic dans le schéma ou la légende le garde.
const maps = [...document.querySelectorAll('.schema .wide, .schema .tall')];
const parts = maps.flatMap(m => [...m.querySelectorAll('[data-p]')]);
const body = document.querySelector('.services tbody');
let chosen = [];
const light = paths => {
  maps.forEach(m => m.classList.toggle('dim', paths.length > 0));
  parts.forEach(({ dataset: d, classList }) => classList.toggle('on', `${d.p} ${d.via} ${d.go}`.split(' ').some(p => paths.includes(p))));
};
const choose = paths => {
  chosen = paths.join() === chosen.join() ? [] : paths;
  keys.forEach(k => k.setAttribute('aria-pressed', chosen.length > 0 && k.dataset.p === chosen.join(' ')));
  light(chosen);
};
// data-go : ce qu'un bloc partagé isole à la place de ses chemins. data-via : les blocs traversés pour y arriver.
const pathsAt = e => {
  const d = e.target.closest('[data-p]')?.dataset;
  return d && (d.go || d.p).split(' ');
};
maps.forEach(m => {
  m.addEventListener('pointerover', e => light(pathsAt(e) || chosen));
  m.addEventListener('pointerleave', () => light(chosen));
  m.addEventListener('click', e => choose(pathsAt(e) || []));
});

// Panne simulée : couper l'Orange Pi éteint le DNS et tout ce qui y mène.
const plan = document.querySelector('.schema');
const outage = document.createElement('div');
outage.className = 'outage';
outage.innerHTML = '<button type="button">Couper l’Orange Pi</button><p><span role="status">Simuler sa panne, pour voir ce qui en dépend.</span></p>';
plan.after(outage);
const cutBtn = outage.firstChild;
const effect = outage.querySelector('span');
const idle = effect.textContent;
const down = 'Le foyer perd le DNS et le DHCP. Mes appareils à distance perdent le filtrage. Les visiteurs ne passent pas par l’Orange Pi : leurs chemins restent en place.';
effect.parentNode.dataset.fit = down; // réserve la hauteur du texte le plus long
cutBtn.addEventListener('click', () => {
  const off = plan.classList.toggle('cut');
  if (chosen.length) choose(chosen);
  cutBtn.textContent = off ? 'Rallumer l’Orange Pi' : 'Couper l’Orange Pi';
  effect.textContent = off ? down : idle;
});

body.addEventListener('pointerover', e => {
  const badge = e.target.closest('.acc');
  const badges = badge ? [badge] : [...e.target.closest('tr').querySelectorAll('.acc')];
  light(badges.flatMap(b => b.dataset.p.split(' ')));
});
body.addEventListener('pointerleave', () => light(chosen));
const keys = [...document.querySelectorAll('.legend [data-p]')].map(span => {
  const b = document.createElement('button');
  const paths = span.dataset.p.split(' ');
  b.type = 'button';
  b.className = 'path';
  b.dataset.p = span.dataset.p;
  b.setAttribute('aria-pressed', 'false');
  b.append(...span.childNodes);
  span.replaceWith(b);
  b.addEventListener('pointerenter', () => light(paths));
  b.addEventListener('pointerleave', () => light(chosen));
  b.addEventListener('click', () => choose(paths));
  return b;
});
