// La page est complète sans JavaScript : ce fichier n'ajoute que du confort.

// Menu mobile : se ferme après un choix, un clic à l'extérieur ou Échap.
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
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd
    ? sections.at(-1)
    : sections.findLast(section => section.getBoundingClientRect().top < innerHeight / 2);
  languageLink.hash = current && current !== sections[0] ? current.id : "";
});

// Captures : agrandies dans la page. Sans JavaScript, le lien ouvre l'image.
const viewer = document.querySelector(".viewer");
const viewerImage = viewer.querySelector("img");

document.querySelectorAll(".shot").forEach(link => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const { width, height, alt } = link.querySelector("img").attributes;
    viewerImage.src = link.href;
    viewerImage.width = width.value;
    viewerImage.height = height.value;
    viewerImage.alt = alt.value;
    viewer.showModal();
  });
});

viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});
