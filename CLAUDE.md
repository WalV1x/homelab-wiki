# Consignes pour Claude Code

Portfolio homelab bilingue pour recruteurs IT, publié par GitHub Pages depuis `main`. HTML, CSS et JavaScript purs : ni framework, ni dépendance, ni build.

## Avant de modifier

- Lire `DESIGN.md` : il fait foi pour les couleurs, polices, espacements, mouvements et interdits. Le mettre à jour si une règle change.
- Pour un ajustement ponctuel, préserver l'existant : pas de refonte ni de changement non demandé.
- Modifier `index.html` (FR) et `en/index.html` (EN) ensemble : même structure, mêmes ancres, même contenu.
- Ne pas toucher à `CNAME`, `.claude/skills/` ni `skills-lock.json`.

## Contenu

- Ne rien inventer : chaque fait, chiffre, date ou service vient du propriétaire ou d'une capture. En cas de doute, demander.
- Ne pas gonfler les compétences ni retirer la mention de l'aide de l'IA.
- Dépôt public. Ne jamais publier, y compris dans les commits, les PR et les captures : adresses IP ou MAC privées, sous-domaines privés, ports, règles de pare-feu, clés, e-mails, noms de clients, emplacement des sauvegardes, failles non corrigées.

## Vérifier

Aperçu local, depuis la racine :

```bash
python3 -m http.server 8000
```

Contrôler les deux langues dans un navigateur, à 1440, 768, 390 et 320 px :

- aucun débordement horizontal, aucune erreur en console ;
- bascule FR/EN, menu mobile et navigation au clavier ;
- page complète sans JavaScript et avec les animations réduites.

Si une icône change, augmenter le `?v=` de ses liens dans les deux pages.

## Livrer

- Travailler sur une branche, jamais directement sur `main`. Le propriétaire fusionne lui-même.
- Ne laisser aucun fichier temporaire dans le dépôt.
