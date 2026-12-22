// La page est complète sans JavaScript : ce fichier n'ajoute que du confort.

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

// Changement de langue : conserve la section affichée.
const languageLink = document.querySelector(".lang a");
const sections = [...document.querySelectorAll("main section")];

languageLink.addEventListener("click", () => {
  const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd
    ? sections.at(-1)
    : sections.findLast(section => section.getBoundingClientRect().top < innerHeight / 2);
  languageLink.hash = current && current !== sections[0] ? current.id : "";
});

// Favicon en boucle : le L s'efface, le carré glisse au départ et retrace le L.
// La première image, identique à l'icône fixe, reste 3 s.
// À l'arrêt si l'onglet est masqué ou si le visiteur réduit les animations.
const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
const staticIcon = icon.href;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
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
