'use strict';

/* ---------- Outils ---------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const motionAllowed = () => matchMedia('(prefers-reduced-motion: no-preference)').matches;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const svgUrl = markup => 'data:image/svg+xml,' + encodeURIComponent(markup);

const createButton = (text, className = '') => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  if (className) button.className = className;
  return button;
};

// Joue une fois, quand l'élément entre à l'écran. Ce qui est déjà visible ou dépassé ne bouge pas.
const onFirstView = (element, play) => {
  if (element.getBoundingClientRect().top <= innerHeight) return;
  element.classList.add('wait');
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    element.classList.remove('wait');
    play();
  }, { threshold: .9 }).observe(element);
};

// Ajoute une classe à chaque élément observé, la première fois qu'il est atteint.
const addClassOnce = (className, rootMargin) => {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
      target.classList.add(className);
      observer.unobserve(target);
    });
  }, { rootMargin });
  return observer;
};

/* ---------- Navigation ---------- */

function initMenu() {
  const rail = $('.rail');
  const button = $('.menu-btn', rail);

  const setOpen = open => {
    rail.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Fermer' : 'Menu';
  };

  document.documentElement.classList.add('js');
  button.hidden = false;
  button.addEventListener('click', () => setOpen(!rail.classList.contains('open')));
  rail.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', event => {
    if (!rail.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !rail.classList.contains('open')) return;
    setOpen(false);
    button.focus();
  });
}

// Section en cours : celle qui croise le tiers supérieur de l'écran, ou Contact en bas de page.
function initCurrentSection() {
  const links = $$('.rail nav a');
  const sections = $$('main > section');
  const crossing = new Set();
  let atPageEnd = false;

  const update = () => {
    let index = atPageEnd ? sections.length - 1 : sections.findLastIndex(section => crossing.has(section));
    if (index < 0) return;
    // Une section absente du sommaire compte pour celle qui la précède.
    const isListed = section => links.some(link => link.hash === `#${section.id}`);
    while (!isListed(sections[index])) index--;
    links.forEach(link => {
      if (link.hash === `#${sections[index].id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) crossing.add(target);
      else crossing.delete(target);
    });
    update();
  }, { rootMargin: '-33% 0px -66% 0px' });
  sections.forEach(section => sectionObserver.observe(section));

  new IntersectionObserver(([entry]) => {
    atPageEnd = entry.isIntersecting;
    update();
  }, { threshold: .9 }).observe($('footer'));
}

// Liens de section : l'adresse publique est copiée, même en local.
function initSectionLinks() {
  const toast = $('.toast');
  const baseUrl = $('link[rel=canonical]').href;
  let toastTimer;

  const copy = async url => {
    toast.textContent = '';
    try {
      await navigator.clipboard.writeText(url);
      toast.textContent = 'Copié';
    } catch {
      toast.textContent = 'Copie impossible';
    }
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 1600);
  };

  $$('main h2').forEach(heading => {
    const wrapper = document.createElement('div');
    const button = createButton('#', 'anchor');
    wrapper.className = 'anchored';
    button.setAttribute('aria-label', `Copier le lien vers « ${heading.textContent} »`);
    button.addEventListener('click', () => copy(`${baseUrl}#${heading.closest('section').id}`));
    heading.replaceWith(wrapper);
    wrapper.append(heading, button);
  });
}

/* ---------- Animations, seulement si le visiteur accepte le mouvement ---------- */

// Entrée unique des blocs sous l'écran ; ce qui est déjà visible ne bouge pas.
function animateEntrances() {
  const observer = addClassOnce('in', '0px 0px -6% 0px');
  const enter = (selector, className) => {
    $$(selector)
      .filter(element => element.getBoundingClientRect().top > innerHeight)
      .forEach(element => {
        element.classList.add(className);
        observer.observe(element);
      });
  };
  enter('main > section:not(.hero, .overview) > *', 'fade');
  enter('.ablock .bar', 'fill');
}

// Filtre DNS : 36 requêtes arrivent une fois, 6 s'arrêtent sur la barrière (17 %).
function animateSieve() {
  const sieve = $('.sieve svg');
  onFirstView(sieve, () => {
    // Les places du fond se remplissent d'abord ; un point bloqué arrive tous les six.
    const passed = $$('.ok circle', sieve).sort((a, b) => b.cx.baseVal.value - a.cx.baseVal.value);
    const order = $$('.ko circle', sieve).flatMap((blocked, i) => {
      const group = passed.slice(5 * i, 5 * i + 5);
      return [...group.slice(0, 3), blocked, ...group.slice(3)];
    });
    order.forEach((circle, i) => circle.animate([
      { transform: `translateX(${4 - circle.cx.baseVal.value}px)`, opacity: 0 },
      { opacity: 1, offset: .2 },
      { transform: 'none', opacity: 1 },
    ], { duration: 900, delay: i * 60, easing: 'ease-out', fill: 'backwards' }));
  });
}

const REVEAL_FROM_LEFT = [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }];

// Règles DNS : la barre se découvre de gauche à droite.
function animateRules() {
  const split = $('.split');
  onFirstView(split, () => split.animate(REVEAL_FROM_LEFT, { duration: 900, easing: 'ease-out' }));
}

// Accueil : le voyant du serveur s'allume une fois.
// Le cache suit le recadrage de la photo, car il a les mêmes dimensions.
async function animatePowerLight() {
  if (scrollY >= 200) return;
  const photo = $('.hero-photo img');
  const cover = new Image(1040, 780);
  cover.alt = '';
  cover.className = 'led';
  cover.src = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="780">
    <radialGradient id="g">
      <stop offset=".55" stop-color="#0B090B"/>
      <stop offset="1" stop-color="#0B090B" stop-opacity="0"/>
    </radialGradient>
    <circle cx="545" cy="601" r="46" fill="url(#g)"/>
  </svg>`);
  photo.after(cover);
  await photo.decode().catch(() => {}); // photo illisible : le cache s'efface quand même
  await cover.animate([
    { opacity: 1 },
    { opacity: 1, offset: .35 },
    { opacity: .35, offset: .5 },
    { opacity: .7, offset: .6 },
    { opacity: 0 },
  ], { duration: 1900, fill: 'forwards' }).finished;
  cover.remove();
}

// Glance : les deux barres se remplissent en temps réel.
function animateRace() {
  const race = $('.race');
  const run = () => $$('i', race).forEach(bar => {
    bar.getAnimations().forEach(animation => animation.cancel());
    bar.animate(REVEAL_FROM_LEFT, Number(bar.dataset.ms));
  });
  const replay = createButton('Rejouer');
  replay.addEventListener('click', run);
  race.append(replay);
  onFirstView(race, run);
}

// Sauvegardes : une copie arrive, la plus ancienne disparaît ; les jours, puis les semaines, puis les mois.
function animateBackups() {
  const keep = $('.keep');
  onFirstView(keep, () => $$('.slots', keep).forEach((row, rowIndex) => {
    const timing = { duration: 600, delay: 300 + rowIndex * 700, easing: 'ease-in-out', fill: 'backwards' };
    const newest = row.lastElementChild;
    [...row.children].forEach(copy => copy.animate([
      { transform: 'translateX(16px)', opacity: copy === newest ? 0 : 1 },
      { transform: 'none', opacity: 1 },
    ], timing));

    const oldest = document.createElement('i');
    oldest.className = 'old';
    row.prepend(oldest);
    oldest.animate([{ opacity: 1 }, { transform: 'translateX(-16px)', opacity: 0 }], timing)
      .onfinish = () => oldest.remove();
  }));
}

// Incidents : le fil avance d'une étape à chaque étape lue.
function animateIncidents() {
  const observer = addClassOnce('done', '99999px 0px -30% 0px');
  $$('.case dl').forEach(list => {
    list.classList.add('trail');
    [...list.children].forEach(step => observer.observe(step));
  });
}

// Schéma : des points circulent sur les liaisons, tant que le schéma est à l'écran et sans pause demandée.
function animateDiagram() {
  const schema = $('.schema');
  new IntersectionObserver(([entry]) => schema.classList.toggle('live', entry.isIntersecting)).observe(schema);

  $$('.e > path', schema).forEach(path => {
    const flow = path.cloneNode();
    flow.classList.add('flow');
    path.after(flow);
  });

  const button = createButton('', 'pause');
  const setPaused = paused => {
    schema.classList.toggle('paused', paused);
    button.textContent = paused ? 'Reprendre l’animation' : 'Mettre en pause';
  };
  setPaused(false);
  button.addEventListener('click', () => setPaused(!schema.classList.contains('paused')));
  $('.legend', schema).append(button);
}

// Favicon : le L devient trois serveurs dont les voyants s'allument, puis revient.
// Joué au chargement, au retour sur l'onglet, puis toutes les 8 secondes.
function animateFavicon() {
  // Edge n'affiche pas plus d'une icône d'onglet toutes les 200 ms environ : au-delà, il saute des images.
  const FRAME_MS = 240;
  const REPEAT_MS = 8000;

  const rect = (x, y, width, height) => `M${x} ${y}h${width}v${height}h${-width}z`;
  // progress : 0 pour le L, 1 pour les trois serveurs ; lights : nombre de voyants allumés
  const drawFrame = (progress, lights = 1) => {
    const body = [
      rect(7, 21, 18, 5),
      rect(7, 6 + 15 * progress, 5, 20 - 15 * progress),
      rect(7, 6, 18 * progress, 5),
      rect(7, 13.5, 18 * progress, 5),
    ];
    const size = 7 - 3 * progress;
    const lamps = [
      rect(18 + 3 * progress, 9 - 2.5 * progress, size, size),
      rect(21, 14, 4, 4),
      rect(21, 21.5, 4, 4),
    ];
    return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="7" fill="#1A2027"/>
      <path fill="#E9EDF2" d="${body.join('')}"/>
      <path fill="#F0A868" d="${lamps.slice(0, lights).join('')}"/>
    </svg>`);
  };

  const icon = $('link[type="image/svg+xml"]');
  const stillIcon = icon.href;
  const frames = [
    drawFrame(.2), drawFrame(.5), drawFrame(.8),
    drawFrame(1), drawFrame(1, 2), drawFrame(1, 3), drawFrame(1, 3),
    drawFrame(.8), drawFrame(.5), drawFrame(.2),
    stillIcon,
  ];
  let playing = false;

  const play = async () => {
    if (playing || document.hidden) return;
    playing = true;
    for (const frame of frames) {
      await wait(FRAME_MS);
      icon.href = frame;
    }
    playing = false;
  };

  play();
  setInterval(play, REPEAT_MS);
  document.addEventListener('visibilitychange', play);
}

// Progression de lecture, pour les navigateurs sans animations liées au défilement
function trackReading() {
  if (CSS.supports('animation-timeline: scroll()')) return;
  const bar = $('.progress');
  const update = () => {
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${scrollY / Math.max(1, scrollable)})`;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

// Recliquer sur l'ancre déjà active rejoue le liseré.
function replaySectionFlash() {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hash !== location.hash) return;
    $(link.hash).getAnimations({ subtree: true })
      .filter(animation => animation.animationName === 'flash')
      .forEach(animation => {
        animation.cancel();
        animation.play();
      });
  });
}

/* ---------- Contenus interactifs ---------- */

// Filtres du tableau des services, par mode d'accès
function initServiceFilters() {
  const filters = $('.filters');
  const buttons = $$('button', filters);
  const rows = $$('.services tbody tr');

  const matches = (row, paths) => $$('.acc', row)
    .some(access => access.dataset.p.split(' ').some(path => paths.includes(path)));

  filters.hidden = false;
  filters.addEventListener('click', event => {
    const selected = event.target.closest('button');
    if (!selected) return;
    const filter = selected.dataset.f;
    rows.forEach(row => {
      row.hidden = filter !== '' && !matches(row, filter.split(' '));
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', button === selected));
    const shown = rows.filter(row => !row.hidden).length;
    $('[role=status]', filters).textContent = `${shown} services affichés sur ${rows.length}`;
  });
}

// Infobulles : au survol, au focus et au toucher ; Échap les ferme.
function initTooltips() {
  const EDGE = 12; // marge avec le bord de l'écran
  const GAP = 6; // écart avec l'élément décrit
  const HEADER = 76; // hauteur de la barre du haut sur mobile
  let current;
  let hideTimer;

  const hide = () => {
    clearTimeout(hideTimer);
    if (current) current.hidden = true;
  };
  const hideSoon = () => {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 120);
  };
  const show = trigger => {
    hide();
    current = document.getElementById(`tip-${trigger.dataset.tip}`);
    current.hidden = false;
    const box = trigger.getBoundingClientRect();
    const maxLeft = document.documentElement.clientWidth - current.offsetWidth - EDGE;
    const above = box.top - current.offsetHeight - GAP;
    const left = Math.max(EDGE, Math.min(box.left, maxLeft));
    const top = above > HEADER ? above : box.bottom + GAP;
    current.style.left = `${left + scrollX}px`;
    current.style.top = `${top + scrollY}px`;
  };

  $$('[data-tip]').forEach(trigger => {
    trigger.tabIndex = 0;
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-describedby', `tip-${trigger.dataset.tip}`);
    trigger.addEventListener('pointerenter', () => show(trigger));
    trigger.addEventListener('pointerleave', hideSoon);
    trigger.addEventListener('focus', () => show(trigger));
    trigger.addEventListener('blur', hide);
  });
  $$('.tip').forEach(tip => {
    tip.addEventListener('pointerenter', () => clearTimeout(hideTimer));
    tip.addEventListener('pointerleave', hideSoon);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hide();
  });
}

// Agrandissement : <dialog> gère Échap, le piège à focus et le retour du focus.
function initZoom() {
  const dialog = document.createElement('dialog');
  const closeButton = createButton('Fermer');
  const view = document.createElement('div');
  dialog.className = 'box';
  closeButton.setAttribute('aria-label', 'Fermer l’agrandissement');
  view.tabIndex = 0;
  view.setAttribute('role', 'region');
  dialog.append(closeButton, view);
  document.body.append(dialog);

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  const open = image => {
    const copy = image.cloneNode();
    // Sur téléphone, l'image affichée est la version étroite : l'agrandissement prend la grande.
    const width = Number(image.getAttribute('width'));
    copy.style.width = `max(${width}px, min(96vw - 34px, ${width * 1.8}px))`;
    view.setAttribute('aria-label', image.alt);
    view.replaceChildren(copy);
    dialog.setAttribute('aria-label', image.alt);
    dialog.showModal();
    view.scrollTo(0, 0);
  };

  $$('.scroll').forEach(frame => {
    const picture = frame.firstElementChild;
    const image = $('img', picture);
    const button = createButton('', 'zoom');
    button.setAttribute('aria-label', `Agrandir : ${image.alt}`);
    button.addEventListener('click', () => open(image));
    picture.before(button);
    button.append(picture);
  });
}

// Usurpation : le même faux paquet, sans puis avec le filtre d'adresses.
function initSpoofing() {
  const PASSED = 'Avant : le pare-feu se fie à l’adresse affichée, le faux paquet passe.';
  const BLOCKED = 'Avant, le faux paquet passait. Après, le filtre voit que l’adresse n’est pas celle du conteneur A : il est bloqué.';

  const lane = (title, gate = '') => `
    <div>
      <h4>${title}</h4>
      <b>Conteneur A</b>
      <span class="wire" aria-hidden="true">${gate}<i></i></span>
      <b>Conteneur B</b>
    </div>`;
  const panel = document.createElement('div');
  panel.className = 'spoof';
  panel.innerHTML = `
    ${lane('Avant')}
    ${lane('Après, avec le filtre d’adresses', '<i class="gate"></i>')}
    <button type="button">Tenter l’usurpation</button>
    <p data-fit="${BLOCKED}"><span role="status">Le conteneur A envoie un paquet avec l’adresse d’un autre conteneur.</span></p>`;
  document.getElementById('usurpation').append(panel);

  const button = $('button', panel);
  const status = $('[role=status]', panel);
  const target = $('b:last-child', panel);
  const [freePacket, filteredPacket] = $$('.wire i:last-child', panel);

  button.addEventListener('click', async () => {
    if (button.ariaDisabled === 'true') return;
    button.ariaDisabled = 'true';
    const animated = motionAllowed();
    const send = (packet, stop) => packet.animate(
      [{ left: 0 }, { left: stop }],
      { duration: animated ? 1800 : 1, easing: 'ease-in-out', fill: 'forwards' },
    ).finished;

    [freePacket, filteredPacket].forEach(packet => {
      packet.getAnimations().forEach(animation => animation.cancel());
    });
    target.classList.remove('hit');

    await send(freePacket, '100%');
    target.classList.add('hit');
    status.textContent = PASSED;
    if (animated) await wait(900);

    await send(filteredPacket, 'calc(55% - 10px)');
    if (animated) {
      filteredPacket.animate([
        { boxShadow: '0 0 0 0 #F0A868' },
        { boxShadow: '0 0 0 14px #F0A86800' },
      ], 600);
    }
    status.textContent = BLOCKED;
    button.ariaDisabled = 'false';
  });
}

/* ---------- Schéma : chemins, pannes et requête DNS ---------- */

// Un chemin ressort au survol du schéma, de sa légende ou du tableau des services.
// Un clic dans le schéma ou la légende le garde.
function initPaths() {
  const maps = $$('.schema .wide, .schema .tall');
  const parts = maps.flatMap(map => $$('[data-p]', map));
  let legendButtons = [];
  let chosen = [];

  const highlight = paths => {
    maps.forEach(map => map.classList.toggle('dim', paths.length > 0));
    parts.forEach(({ dataset, classList }) => {
      const own = `${dataset.p} ${dataset.via} ${dataset.go}`.split(' ');
      classList.toggle('on', own.some(path => paths.includes(path)));
    });
  };
  const showChosen = () => highlight(chosen);
  const select = paths => {
    chosen = paths;
    legendButtons.forEach(button => {
      button.setAttribute('aria-pressed', chosen.length > 0 && button.dataset.p === chosen.join(' '));
    });
    showChosen();
  };
  const toggle = paths => select(paths.join() === chosen.join() ? [] : paths);

  // data-go : ce qu'un bloc partagé isole à la place de ses chemins.
  // data-via : les blocs traversés pour y arriver.
  const pathsAt = event => {
    const data = event.target.closest('[data-p]')?.dataset;
    return data && (data.go || data.p).split(' ');
  };
  maps.forEach(map => {
    map.addEventListener('pointerover', event => highlight(pathsAt(event) ?? chosen));
    map.addEventListener('pointerleave', showChosen);
    map.addEventListener('click', event => toggle(pathsAt(event) ?? []));
  });

  legendButtons = $$('.legend [data-p]').map(label => {
    const button = createButton('', 'path');
    const paths = label.dataset.p.split(' ');
    button.dataset.p = label.dataset.p;
    button.setAttribute('aria-pressed', 'false');
    button.append(...label.childNodes);
    button.addEventListener('pointerenter', () => highlight(paths));
    button.addEventListener('pointerleave', showChosen);
    button.addEventListener('click', () => toggle(paths));
    label.replaceWith(button);
    return button;
  });

  const services = $('.services tbody');
  services.addEventListener('pointerover', event => {
    const badge = event.target.closest('.acc');
    const badges = badge ? [badge] : $$('.acc', event.target.closest('tr'));
    highlight(badges.flatMap(({ dataset }) => dataset.p.split(' ')));
  });
  services.addEventListener('pointerleave', showChosen);

  return { maps, select, isChosen: path => chosen.includes(path) };
}

// Sous le schéma : trois pannes à simuler et une requête DNS à suivre.
function initSimulations({ maps, select, isChosen }) {
  const INTRO = 'Simuler une panne, ou suivre une requête DNS jusqu’à sa réponse.';
  const ANSWER = 'Le site a reçu sa réponse d’un résolveur public. La publicité s’est arrêtée à AdGuard Home : rien n’est sorti du réseau.';
  const OUTAGES = {
    pi: {
      cut: 'Couper l’Orange Pi',
      restore: 'Rallumer l’Orange Pi',
      effect: 'Le foyer perd le DNS et le DHCP. Mes appareils à distance perdent le filtrage. Les visiteurs ne passent pas par l’Orange Pi : leurs chemins restent en place.',
    },
    srv: {
      cut: 'Couper le serveur',
      restore: 'Rallumer le serveur',
      effect: 'Les 11 conteneurs s’arrêtent : sites, jeux, outils privés et sauvegardes. Le foyer garde le DNS et le DHCP, assurés par l’Orange Pi.',
    },
    net: {
      cut: 'Couper Internet',
      restore: 'Rétablir Internet',
      effect: 'Les sites, les jeux et l’accès à distance ne sont plus joignables. À la maison, les appareils joignent toujours les deux machines.',
    },
  };

  const schema = $('.schema');
  const panel = document.createElement('div');
  panel.className = 'demo';
  panel.innerHTML = `
    <div></div>
    <p data-fit="${OUTAGES.pi.effect}"><span role="status">${INTRO}</span></p>`;
  const status = $('[role=status]', panel);
  const outageButtons = Object.entries(OUTAGES).map(([key, { cut }]) => {
    const button = createButton(cut);
    button.dataset.k = key;
    return button;
  });
  panel.firstElementChild.append(...outageButtons, createButton('Envoyer une requête DNS'));
  schema.after(panel);

  const setOutage = key => {
    if (key) schema.dataset.cut = key;
    else delete schema.dataset.cut;
    outageButtons.forEach(button => {
      const active = button.dataset.k === key;
      const { cut, restore } = OUTAGES[button.dataset.k];
      button.classList.toggle('on', active);
      button.textContent = active ? restore : cut;
    });
    status.textContent = key ? OUTAGES[key].effect : INTRO;
  };

  let request; // AbortController de la requête en cours

  // La requête part d'un appareil du foyer : un site obtient sa réponse, une publicité s'arrête à AdGuard Home.
  const playRequest = async (dot, signal) => {
    const map = maps.find(element => element.getBoundingClientRect().width > 0);
    const [[home, filter], [out, resolver]] = $$('.e path[data-via~=req]:not(.flow)', map)
      .map(path => [path.getPointAtLength(0), path.getPointAtLength(path.getTotalLength())]);
    const label = map.matches('.wide') ? { x: -4, y: 22 } : { x: -13, y: 5 };

    const send = (name, className) => {
      dot.setAttribute('class', className);
      dot.innerHTML = `<circle r="6"/><text x="${label.x}" y="${label.y}" text-anchor="end">${name}</text>`;
      map.append(dot);
    };
    // Chaque étape s'interrompt si une autre action a remplacé la requête.
    const step = async promise => {
      await promise;
      signal.throwIfAborted();
    };
    const move = (from, to, duration) => step(dot.animate(
      [from, to].map(({ x, y }) => ({ transform: `translate(${x}px, ${y}px)` })),
      { duration, easing: 'ease-in-out', fill: 'forwards' },
    ).finished);
    const pause = ms => step(wait(ms));

    status.textContent = 'Un site est demandé : AdGuard Home l’accepte.';
    send('site', 'dot');
    await move(home, filter, 2200);
    await pause(800);
    await move(out, resolver, 1200);
    status.textContent = 'Un résolveur public répond.';
    await move(resolver, out, 1200);
    await move(filter, home, 2000);
    await pause(700);

    status.textContent = 'Une publicité est demandée : AdGuard Home la bloque.';
    send('publicité', 'dot ad');
    await move(home, filter, 2200);
    await pause(600);
    await step(dot.firstChild.animate(
      [{}, { transform: 'scale(2.6)', opacity: 0 }],
      { duration: 900, easing: 'ease-out', fill: 'forwards' },
    ).finished);
  };

  const startRequest = async () => {
    const controller = new AbortController();
    const { signal } = controller;
    request = controller;
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const finish = () => {
      dot.remove();
      schema.classList.remove('ask');
      if (isChosen('req')) select([]);
    };
    signal.addEventListener('abort', finish);

    setOutage();
    select(['req']);
    schema.classList.add('ask');
    try {
      if (motionAllowed()) {
        await playRequest(dot, signal);
      } else {
        status.textContent = ANSWER;
        await wait(3000);
      }
    } catch (error) {
      if (!signal.aborted) throw error;
    }
    if (signal.aborted) return;
    status.textContent = ANSWER;
    controller.abort();
  };

  panel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    request?.abort();
    const { k: key } = button.dataset;
    if (!key) {
      startRequest();
      return;
    }
    select([]);
    setOutage(schema.dataset.cut === key ? undefined : key);
  });
}

/* ---------- Démarrage : l'ordre compte, certaines fonctions modifient ce que les suivantes lisent ---------- */

initMenu();
initCurrentSection();
initServiceFilters();

if (motionAllowed()) {
  animateEntrances();
  animateSieve();
  animateRules();
  animatePowerLight();
  animateRace();
  animateBackups();
  animateIncidents();
  animateDiagram();
  animateFavicon();
  trackReading();
  replaySectionFlash();
}

initTooltips();
initSectionLinks();
initZoom();
initSpoofing();
initSimulations(initPaths());
