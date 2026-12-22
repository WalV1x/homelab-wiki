# Direction artistique

Documentation d'ingénierie sobre : fond charbon, texte dense mais aéré, filets fins, preuves chiffrées. La mise en forme sert à trouver l'information, jamais à décorer.

## Palette

| Jeton | Valeur | Usage | Sur `--bg` | Sur `--surface` |
|---|---|---|---|---|
| `--bg` | `#0e0e0f` | Fond de page | | |
| `--surface` | `#151517` | Cadre des schémas | | |
| `--border` | `#242428` | Filets horizontaux de 1 px, décoratifs | 1,25:1 | 1,18:1 |
| `--line` | `#6e6e74` | Tracés, flèches et contours porteurs de sens | 3,81:1 | 3,60:1 |
| `--text` | `#ecece8` | Texte principal | 16,29:1 | 15,40:1 |
| `--muted` | `#9a9aa2` | Texte secondaire | 6,91:1 | 6,53:1 |
| `--accent` | `#8fbf9f` | Chemin privé (VPN) ou valeur mesurée | 9,30:1 | 8,79:1 |

Seuils visés : 4,5:1 pour le texte (WCAG 1.4.3), 3:1 pour les tracés utiles (WCAG 1.4.11).

L'accent vert sauge garde un sens strict. Il n'est jamais seul à porter l'information : un tracé pointillé ou un texte dit la même chose. Le survol et le focus utilisent `--text`, pas l'accent. Seule exception : le fond de la favicon.

## Typographie

- **IBM Plex Sans** (400, 600) : titres et corps. Corps de 16 px, interligne 1,6, 68 caractères par ligne au plus pour la prose.
- **IBM Plex Mono** (400) : mesures, unités, étiquettes techniques, sous-titres des schémas. Chiffres tabulaires.
- Fichiers WOFF2 hébergés dans `assets/fonts/`, sous-ensemble latin, `font-display: swap`. Aucun CDN.
- 13 px minimum dans l'interface, 12 px rendus dans les schémas.
- Titres en casse de phrase dans les deux langues, sans point final.

## Composition

- Largeur globale de 1080 px, sur une grille asymétrique : une colonne de repères de 216 px pour les titres, puis le contenu.
- La prose reste à 68 caractères dans la seconde colonne. Les schémas et les grands tableaux prennent les 1080 px ; leur première colonne s'aligne sur celle des repères.
- Les sections sont séparées par un filet horizontal de 1 px. Pas de cartes, d'ombres ni de halos.
- Rayon de 0 px partout.
- Ce qui se compare va dans un tableau à filets horizontaux. Ce qui se définit va dans une liste `<dl>`.
- Sous 700 px, les tableaux s'empilent et chaque cellule rappelle l'intitulé de sa colonne.

## Icônes et médias

- Pas d'icônes. Le caractère ↗ signale un lien externe.
- Une icône SVG n'est admise que si elle remplit une fonction que le texte ne peut pas remplir : trait de 1,75 px, `aria-hidden="true"`.
- Captures et photos réelles, brutes, avec un filet de 1 px et une légende technique. Jamais de maquette d'ordinateur ou de navigateur.
- Les domaines et adresses IP des captures sont masqués par un aplat, pas par un flou. Les numéros de série aussi. Les captures personnelles (trajets, favoris, navigation) ne sont pas publiées.

## Schémas

- SVG en ligne, avec `<title>` et `<desc>`.
- Deux dessins par schéma : horizontal à partir de 1100 px, vertical en dessous.
- Lignes orthogonales. Trait plein : chemin public ou local. Trait pointillé vert : VPN.
- Contour plein pour une machine physique. Le pointillé est réservé au VPN.

## Bilingue et ton

- `index.html` (FR) et `en/index.html` (EN) ont la même structure et les mêmes ancres.
- La bascule « FR / EN » est un texte dans l'en-tête et conserve la section en cours.
- Phrases courtes, factuelles, à la première personne : problème, choix, limite.
- Tout chiffre indique sa source. Pas de statut « en direct », pas d'adjectif publicitaire.

## Mouvement

- Il montre une donnée ou un flux : trafic sur les schémas (blanc pour Internet et le réseau local, vert pour le VPN), remplissage unique des barres DNS.
- Schémas : lecture seulement à l'écran, bouton de pause. Favicon : le L se retrace toutes les 5 secondes environ, arrêt si l'onglet est masqué.
- Mesures DNS : les chiffres défilent une fois jusqu'à leur valeur réelle, à largeur constante.
- À partir de 960 px, le titre reste visible à côté de sa section pendant la lecture.
- Filets : un trait clair parcourt une fois le haut des sections, puis les lignes des listes, à leur arrivée à l'écran. Le texte ne bouge pas et reste toujours visible.
- Survol : couleur, contour, filet de tableau et soulignement, en 150 ms au plus. Sur un schéma, seul le trafic qui traverse la boîte survolée reste visible.
- Repères : section en cours soulignée dans le menu, ligne d'1 px pour l'avancée dans la page, fondu entre FR et EN.
- `prefers-reduced-motion` coupe toutes les animations et transitions. Sans JavaScript, la page est fixe et complète.

## Interdits

- Badge ou pastille au-dessus du titre, étiquette encadrée par technologie, accueil centré, double bouton d'action.
- Dégradé, néon, verre dépoli, 3D, grille de points, faux terminal, emoji.
- Apparition de sections au défilement, soulèvement au survol, parallaxe.
