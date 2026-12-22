// La page est complète sans JavaScript : ce fichier n'ajoute que du confort.

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Sommaire mobile : se ferme après un choix, un clic à l'extérieur ou Échap.
const menu = document.querySelector(".menu");

document.addEventListener("click", event => {
  if (menu.open && (event.target.closest(".menu a") || !menu.contains(event.target))) {
    menu.open = false;
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});

// Section affichée, vide pour l'accueil.
const sections = [...document.querySelectorAll("main section")];

function currentSection() {
  const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  // En bas de page, plusieurs sections sont visibles : celle de l'adresse l'emporte.
  const target = sections.find(section => `#${section.id}` === location.hash);
  const current = atEnd
    ? (target?.getBoundingClientRect().top >= 0 ? target : sections.at(-1))
    : sections.findLast(section => section.getBoundingClientRect().top < innerHeight / 2);
  return current && current !== sections[0] ? current.id : "";
}

// Changement de langue : conserve la section affichée.
const languageLink = document.querySelector(".lang a");
languageLink.addEventListener("click", () => { languageLink.hash = currentSection(); });

// Menus : signale la section affichée.
const sectionLinks = document.querySelectorAll(".site-header nav li a");
let shownSection = "";

function updateMenu() {
  const id = currentSection();
  if (id === shownSection) return;
  shownSection = id;
  sectionLinks.forEach(link => {
    if (link.hash === `#${id}`) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}

document.addEventListener("scroll", updateMenu, { passive: true });
addEventListener("hashchange", updateMenu);

// Schémas : le trafic circule quand le schéma est visible, sauf mise en pause.
const diagrams = [...document.querySelectorAll(".diagram")];
const labels = document.documentElement.lang === "en"
  ? { pause: "Pause animation", play: "Play animation" }
  : { pause: "Mettre l’animation en pause", play: "Relancer l’animation" };
const visible = new Set();
let paused = false;

const toggles = diagrams.map(diagram => {
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "motion-toggle";
  toggle.addEventListener("click", () => {
    paused = !paused;
    updateDiagrams();
  });
  diagram.classList.add("animated");
  diagram.parentElement.append(toggle);
  return toggle;
});

function updateDiagrams() {
  diagrams.forEach(diagram => diagram.classList.toggle("playing", visible.has(diagram) && !paused));
  toggles.forEach(toggle => { toggle.textContent = paused ? labels.play : labels.pause; });
}

const diagramObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => visible[entry.isIntersecting ? "add" : "delete"](entry.target));
  updateDiagrams();
});
diagrams.forEach(diagram => diagramObserver.observe(diagram));
updateDiagrams();

// Survol d'une boîte : seul le trafic qui la traverse reste visible.
document.querySelectorAll(".diagram svg").forEach(svg => {
  const packets = [...svg.querySelectorAll(".packet")];
  const crosses = (packet, { x, y, width, height }) => {
    for (let step = 0; step <= packet.getTotalLength(); step += 5) {
      const point = packet.getPointAtLength(step);
      if (point.x > x && point.x < x + width && point.y > y && point.y < y + height) return true;
    }
    return false;
  };
  svg.querySelectorAll("rect:not(.node)").forEach(box => {
    box.addEventListener("pointerenter", () => {
      packets.forEach(packet => packet.classList.toggle("dimmed", !crosses(packet, box.getBBox())));
    });
    box.addEventListener("pointerleave", () => {
      packets.forEach(packet => packet.classList.remove("dimmed"));
    });
  });
});

// Mesures DNS : les chiffres défilent jusqu'à leur valeur, à largeur constante.
function countUp(value) {
  if (reducedMotion.matches) return;
  const final = value.textContent;
  const start = performance.now();
  requestAnimationFrame(function step(now) {
    const progress = Math.min(Math.max(now - start, 0) / 900, 1);
    const eased = 1 - (1 - progress) ** 3;
    value.textContent = progress === 1 ? final : final.replace(/\d+(?:[\s,]\d{3})*/g, number => {
      const digits = number.replace(/\D/g, "");
      const current = String(Math.floor(digits * eased)).padStart(digits.length, "0");
      let index = 0;
      return number.replace(/\d/g, () => current[index++]);
    });
    if (progress < 1) requestAnimationFrame(step);
  });
}

// Filets et barres DNS : se tracent une fois, à leur arrivée à l'écran.
const arrivalObserver = new IntersectionObserver(entries => {
  entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
    target.classList.add("arrived");
    if (target.matches(".measures")) target.querySelectorAll(".measure > span").forEach(countUp);
    arrivalObserver.unobserve(target);
  });
}, { rootMargin: "0px 0px -15%" });

document.querySelectorAll("dl > div").forEach(row => {
  row.style.setProperty("--step", [...row.parentElement.children].indexOf(row));
});
document.querySelectorAll("section, dl, .bars, .measures").forEach(element => arrivalObserver.observe(element));

// Favicon en boucle : le L s'efface, le carré glisse au départ et retrace le L.
// La première image, identique à l'icône fixe, reste 3 s.
// À l'arrêt si l'onglet est masqué ou si le visiteur réduit les animations.
const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
const staticIcon = icon.href;
const frames = [
  "M6 4h6v18h14v6H6zM18 8h8v8h-8z",
  "M6 10h6v12h14v6H6zM18 8h8v8h-8z",
  "M6 16h6v6h14v6H6zM18 8h8v8h-8z",
  "M6 22h20v6H6zM18 8h8v8h-8z",
  "M13 22h13v6H13zM18 8h8v8h-8z",
  "M20 22h6v6h-6zM18 8h8v8h-8z",
  "M18 8h8v8h-8z",
  "M14 6h8v8h-8z",
  "M10 5h7v7h-7z",
  "M6 4h6v6H6z",
  "M6 4h6v12H6z",
  "M6 4h6v18H6z",
  "M6 4h6v24H6z",
  "M6 4h6v18h7v6H6z",
  "M6 4h6v18h14v6H6z",
  "M6 4h6v18h14v6H6zM20 10h4v4h-4z"
].map(path => "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
  '<path fill="#8fbf9f" d="M0 0h32v32H0z"/>' +
  `<path fill="#0e0e0f" d="${path}"/></svg>`
));
let timer;

function showFrame(index) {
  icon.href = frames[index];
  timer = setTimeout(showFrame, index === 0 ? 3000 : 120, (index + 1) % frames.length);
}

function updateFavicon() {
  clearTimeout(timer);
  if (document.hidden || reducedMotion.matches) {
    icon.href = staticIcon;
  } else {
    showFrame(0);
  }
}

document.addEventListener("visibilitychange", updateFavicon);
reducedMotion.addEventListener("change", updateFavicon);
updateFavicon();
