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

  // Joue une fois, quand l'élément entre à l'écran. Ce qui est déjà visible ou dépassé ne bouge pas.
  const firstView = (el, play) => {
    if (el.getBoundingClientRect().top <= innerHeight) return;
    el.classList.add('wait');
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      el.classList.remove('wait');
      play();
    }, { threshold: .9 }).observe(el);
  };

  // Filtre DNS : 36 requêtes arrivent une fois, 6 s'arrêtent sur la barrière (17 %).
  const sieve = document.querySelector('.sieve svg');
  firstView(sieve, () => {
    // Les places du fond se remplissent d'abord ; un point bloqué arrive tous les six.
    const passed = [...sieve.querySelectorAll('.ok circle')].sort((a, b) => b.cx.baseVal.value - a.cx.baseVal.value);
    const order = [...sieve.querySelectorAll('.ko circle')].flatMap((c, i) => [...passed.slice(5 * i, 5 * i + 3), c, ...passed.slice(5 * i + 3, 5 * i + 5)]);
    order.forEach((c, i) => c.animate(
      [{ transform: `translateX(${4 - c.cx.baseVal.value}px)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'none', opacity: 1 }],
      { duration: 900, delay: i * 60, easing: 'ease-out', fill: 'backwards' }));
  });

  // Règles DNS : la barre se découvre de gauche à droite.
  const split = document.querySelector('.split');
  firstView(split, () => split.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 900, easing: 'ease-out' }));

  // Accueil : le voyant du serveur s'allume une fois. Le cache suit le recadrage de la photo, car il a les mêmes dimensions.
  if (scrollY < 200) {
    const photo = document.querySelector('.hero-photo img');
    const led = new Image(1040, 780);
    led.alt = '';
    led.className = 'led';
    led.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="780"><radialGradient id="g"><stop offset=".55" stop-color="#0B090B"/><stop offset="1" stop-color="#0B090B" stop-opacity="0"/></radialGradient><circle cx="545" cy="601" r="46" fill="url(#g)"/></svg>');
    photo.after(led);
    photo.decode().catch(() => {}).then(() => led.animate(
      [{ opacity: 1 }, { opacity: 1, offset: .35 }, { opacity: .35, offset: .5 }, { opacity: .7, offset: .6 }, { opacity: 0 }],
      { duration: 1900, fill: 'forwards' }).finished).then(() => led.remove());
  }

  // Glance : les deux barres se remplissent en temps réel.
  const race = document.querySelector('.race');
  const run = () => race.querySelectorAll('i').forEach(i => {
    i.getAnimations().forEach(a => a.cancel());
    i.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], +i.dataset.ms);
  });
  const again = document.createElement('button');
  again.type = 'button';
  again.textContent = 'Rejouer';
  again.addEventListener('click', run);
  race.append(again);
  firstView(race, run);

  // Sauvegardes : une copie arrive, la plus ancienne disparaît ; les jours, puis les semaines, puis les mois.
  const keep = document.querySelector('.keep');
  firstView(keep, () => keep.querySelectorAll('.slots').forEach((row, n) => {
    const t = { duration: 600, delay: 300 + n * 700, easing: 'ease-in-out', fill: 'backwards' };
    const old = document.createElement('i');
    old.className = 'old';
    [...row.children].forEach((c, i, all) => c.animate(
      [{ transform: 'translateX(16px)', opacity: i === all.length - 1 ? 0 : 1 }, { transform: 'none', opacity: 1 }], t));
    row.prepend(old);
    old.animate([{ opacity: 1 }, { transform: 'translateX(-16px)', opacity: 0 }], t).onfinish = () => old.remove();
  }));

  // Incidents : le fil avance d'une étape à chaque étape lue.
  const reading = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('done'); reading.unobserve(e.target); }
  }), { rootMargin: '99999px 0px -30% 0px' });
  document.querySelectorAll('.case dl').forEach(dl => {
    dl.classList.add('trail');
    [...dl.children].forEach(step => reading.observe(step));
  });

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

  // Favicon : le L devient trois serveurs dont les voyants s'allument, puis revient.
  // Joué au chargement, au retour sur l'onglet, puis toutes les 8 secondes.
  // Edge n'affiche pas plus d'une icône d'onglet toutes les 200 ms environ : au-delà, il saute des images.
  const icon = document.querySelector('link[type="image/svg+xml"]');
  const still = icon.href;
  const rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
  // a : 0 pour le L, 1 pour les trois serveurs ; lit : voyants allumés
  const rack = (a, lit = 1) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1A2027"/><path fill="#E9EDF2" d="${rect(7, 21, 18, 5) + rect(7, 6 + 15 * a, 5, 20 - 15 * a) + rect(7, 6, 18 * a, 5) + rect(7, 13.5, 18 * a, 5)}"/><path fill="#F0A868" d="${rect(18 + 3 * a, 9 - 2.5 * a, 7 - 3 * a, 7 - 3 * a) + (lit > 1 ? rect(21, 14, 4, 4) : '') + (lit > 2 ? rect(21, 21.5, 4, 4) : '')}"/></svg>`);
  const frames = [rack(.2), rack(.5), rack(.8), rack(1), rack(1, 2), rack(1, 3), rack(1, 3), rack(.8), rack(.5), rack(.2)];
  let playing = false;
  const playIcon = () => {
    if (playing || document.hidden) return;
    playing = true;
    let i = 0;
    const timer = setInterval(() => {
      if (i === frames.length) { clearInterval(timer); playing = false; icon.href = still; return; }
      icon.href = frames[i++];
    }, 240);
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
    copy.style.width = `max(${img.naturalWidth}px, min(96vw - 34px, ${img.naturalWidth * 1.8}px))`;
    view.setAttribute('role', 'region');
    view.setAttribute('aria-label', img.alt);
    view.replaceChildren(copy);
    box.setAttribute('aria-label', img.alt);
    box.showModal();
    view.scrollTo(0, 0);
  });
});

// Usurpation : le même faux paquet, sans puis avec le filtre d'adresses.
const spoof = document.createElement('div');
spoof.className = 'spoof';
const lane = (title, gate) => `<div><h4>${title}</h4><b>Conteneur A</b><span class="wire" aria-hidden="true">${gate}<i></i></span><b>Conteneur B</b></div>`;
spoof.innerHTML = lane('Avant', '') + lane('Après, avec le filtre d’adresses', '<i class="gate"></i>') + '<button type="button">Tenter l’usurpation</button><p><span role="status">Le conteneur A envoie un paquet avec l’adresse d’un autre conteneur.</span></p>';
const verdicts = ['Avant : le pare-feu se fie à l’adresse affichée, le faux paquet passe.', 'Avant, le faux paquet passait. Après, le filtre voit que l’adresse n’est pas celle du conteneur A : il est bloqué.'];
const verdict = spoof.querySelector('[role]');
verdict.parentNode.dataset.fit = verdicts[1];
document.getElementById('usurpation').append(spoof);
spoof.querySelector('button').addEventListener('click', async e => {
  const button = e.currentTarget;
  if (button.ariaDisabled === 'true') return;
  button.ariaDisabled = 'true';
  const calm = !matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const packets = [...spoof.querySelectorAll('.wire i:last-child')];
  const target = spoof.querySelector('b:last-child');
  packets.forEach(p => p.getAnimations().forEach(a => a.cancel()));
  target.classList.remove('hit');
  const go = (packet, stop) => packet.animate([{ left: 0 }, { left: stop }], { duration: calm ? 1 : 1800, easing: 'ease-in-out', fill: 'forwards' }).finished;
  await go(packets[0], '100%');
  target.classList.add('hit');
  verdict.textContent = verdicts[0];
  if (!calm) await new Promise(done => setTimeout(done, 900));
  await go(packets[1], 'calc(55% - 10px)');
  if (!calm) packets[1].animate([{ boxShadow: '0 0 0 0 #F0A868' }, { boxShadow: '0 0 0 14px #F0A86800' }], 600);
  verdict.textContent = verdicts[1];
  button.ariaDisabled = 'false';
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

// Sous le schéma : trois pannes à simuler et une requête DNS à suivre.
const plan = document.querySelector('.schema');
const faults = {
  pi: ['Couper l’Orange Pi', 'Rallumer l’Orange Pi', 'Le foyer perd le DNS et le DHCP. Mes appareils à distance perdent le filtrage. Les visiteurs ne passent pas par l’Orange Pi : leurs chemins restent en place.'],
  srv: ['Couper le serveur', 'Rallumer le serveur', 'Les 11 conteneurs s’arrêtent : sites, jeux, outils privés et sauvegardes. Le foyer garde le DNS et le DHCP, assurés par l’Orange Pi.'],
  net: ['Couper Internet', 'Rétablir Internet', 'Les sites, les jeux et l’accès à distance ne sont plus joignables. À la maison, les appareils joignent toujours les deux machines.'],
};
const demo = document.createElement('div');
demo.className = 'demo';
demo.innerHTML = `<div>${Object.entries(faults).map(([k, [name]]) => `<button type="button" data-k="${k}">${name}</button>`).join('')}<button type="button">Envoyer une requête DNS</button></div><p data-fit="${faults.pi[2]}"><span role="status">Simuler une panne, ou suivre une requête DNS jusqu’à sa réponse.</span></p>`;
plan.after(demo);
const effect = demo.querySelector('span');
const idle = effect.textContent;
const setCut = key => {
  if (key) plan.dataset.cut = key; else delete plan.dataset.cut;
  demo.querySelectorAll('[data-k]').forEach(b => {
    const on = b.dataset.k === key;
    b.classList.toggle('on', on);
    b.textContent = faults[b.dataset.k][+on];
  });
  effect.textContent = key ? faults[key][2] : idle;
};

// La requête part d'un appareil du foyer : un site obtient sa réponse, une publicité s'arrête à AdGuard Home.
let stopAsk = () => {};
const ask = async () => {
  setCut();
  if (chosen.length) choose(chosen);
  chosen = ['req'];
  light(chosen);
  plan.classList.add('ask');
  const map = maps.find(m => m.getBoundingClientRect().width);
  const ends = [...map.querySelectorAll('.e path[data-via~=req]:not(.flow)')].map(p => [p.getPointAtLength(0), p.getPointAtLength(p.getTotalLength())]);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const side = map.matches('.wide') ? 'x="-4" y="22" text-anchor="end"' : 'x="-13" y="5" text-anchor="end"';
  let live = true;
  stopAsk = () => {
    live = false;
    stopAsk = () => {};
    dot.remove();
    plan.classList.remove('ask');
    if (chosen[0] === 'req') chosen = [];
    light(chosen);
  };
  const move = (from, to, ms) => dot.animate([from, to].map(p => ({ transform: `translate(${p.x}px, ${p.y}px)` })), { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).finished;
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const [[home, filter], [out, resolver]] = ends;
  const send = (name, kind) => {
    dot.setAttribute('class', 'dot ' + kind);
    dot.innerHTML = `<circle r="6"/><text ${side}>${name}</text>`;
    map.append(dot);
  };
  const steps = matchMedia('(prefers-reduced-motion: no-preference)').matches ? [
    () => { effect.textContent = 'Un site est demandé : AdGuard Home l’accepte.'; send('site', ''); return move(home, filter, 2200); },
    () => wait(800),
    () => move(out, resolver, 1200),
    () => { effect.textContent = 'Un résolveur public répond.'; return move(resolver, out, 1200); },
    () => move(filter, home, 2000),
    () => wait(700),
    () => { effect.textContent = 'Une publicité est demandée : AdGuard Home la bloque.'; send('publicité', 'ad'); return move(home, filter, 2200); },
    () => wait(600),
    () => dot.firstChild.animate([{}, { transform: 'scale(2.6)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished,
  ] : [() => wait(3000)];
  if (steps.length === 1) effect.textContent = answer;
  for (const step of steps) {
    await step();
    if (!live) return;
  }
  effect.textContent = answer;
  stopAsk();
};
const answer = 'Le site a reçu sa réponse d’un résolveur public. La publicité s’est arrêtée à AdGuard Home : rien n’est sorti du réseau.';
demo.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  stopAsk();
  if (!b.dataset.k) return void ask();
  if (chosen.length) choose(chosen);
  setCut(plan.dataset.cut === b.dataset.k ? undefined : b.dataset.k);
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
