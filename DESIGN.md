# Direction artistique

Documentation d'ingénierie sobre : fond sombre, texte dense mais aéré, filets fins, preuves chiffrées. La mise en forme sert à trouver l'information, jamais à décorer.

## Palette

| Jeton | Valeur | Usage | Contraste sur `#09090b` |
|---|---|---|---|
| `--bg` | `#09090b` | Fond de page | |
| `--surface` | `#111113` | Surfaces rares : schémas, nœuds | |
| `--border` | `#27272a` | Bordures 1 px, filets | 1,34:1 (décoratif) |
| `--line` | `#71717a` | Contours et flèches porteurs de sens dans les schémas | 4,12:1 |
| `--text` | `#fafafa` | Texte principal | 19,06:1 |
| `--muted` | `#a1a1aa` | Texte secondaire | 7,76:1 |
| `--accent` | `#8fbf9f` | Accès privé (VPN), focus, liens au survol, mesures | 9,59:1 |

L'accent est un vert sauge, issu du vert « Protégé par VPN » de l'ancien site. Il garde un sens : **chemin privé ou valeur mesurée**. Il n'est jamais seul porteur de l'information (icône, tracé pointillé ou texte l'accompagnent).

`--line` s'ajoute à la palette demandée, car `#27272a` ne suffit pas pour un tracé qu'il faut lire (3:1 exigé par WCAG 1.4.11).

## Typographie

- **Inter** variable : titres et corps. Corps 16 px, interligne 1,6, 68 caractères par ligne au plus.
- **JetBrains Mono** variable : métriques, ports, étiquettes techniques, sous-titres des schémas.
- Polices hébergées sur le site, sous-ensemble latin, `font-display: swap`.
- Texte de 13 px minimum, 12 px minimum dans les schémas une fois rendus.
- Titres en casse de phrase, dans les deux langues, sans point final.

## Composition

- Largeur de contenu : 1080 px. Tout est aligné à gauche.
- Les sections sont séparées par un filet, pas par des cartes.
- Une information comparable va dans un tableau, une définition dans une liste de définitions.
- Rayon de 6 px au plus, réservé aux surfaces et aux images.
- Sur mobile, les tableaux s'empilent en conservant le nom de chaque colonne.

## Icônes

Lucide uniquement, intégrées en SVG, trait de 1,75 px. Décoratives, donc masquées aux lecteurs d'écran.

## Schémas

- SVG en ligne, avec titre et description.
- Deux dessins par schéma : horizontal à partir de 1100 px, vertical en dessous. Pas de réduction qui rendrait le texte minuscule.
- Trait plein : chemin public ou local. Trait pointillé vert : chemin chiffré.

## Bilingue

FR et EN complets, même structure, mêmes ancres. La bascule est un lien discret dans l'en-tête et conserve la section en cours.

## Interdits

Dégradés, néons, flou ou verre dépoli, 3D, grilles de cartes arrondies identiques, emojis, animations décoratives. Aucun contenu ne dépend d'une animation ; `prefers-reduced-motion` est respecté.
