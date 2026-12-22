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

// Favicon : les deux voyants du serveur s'allument en alternance.
// À l'arrêt si l'onglet est masqué ou si le visiteur réduit les animations.
const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
const staticIcon = icon.href;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const frames = [8, 20].map(y => "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
  '<path fill="#8fbf9f" d="M0 0h32v32H0z"/>' +
  '<path fill="#0e0e0f" d="M4 6h24v8H4zM4 18h24v8H4z"/>' +
  `<path fill="#8fbf9f" d="M8 ${y}h4v4H8z"/></svg>`
));
let frame = 0;
let timer;

function updateFavicon() {
  clearInterval(timer);
  icon.href = staticIcon;
  if (document.hidden || reducedMotion.matches) return;
  timer = setInterval(() => {
    frame = 1 - frame;
    icon.href = frames[frame];
  }, 1000);
}

document.addEventListener("visibilitychange", updateFavicon);
reducedMotion.addEventListener("change", updateFavicon);
updateFavicon();
