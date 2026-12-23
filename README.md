# Homelab de Liandro Gameiro da Silva

[![Illustration 3D du homelab : un serveur Proxmox portant onze cubes, un par conteneur, relié par un câble à un Orange Pi. Texte : 11 conteneurs, aucun port ouvert.](assets/images/web/homelab-3d.webp)](https://wiki.walvix.xyz/)

Site qui documente mon homelab Proxmox : architecture, services, filtrage DNS, incidents résolus, sécurité et limites. L'infrastructure et le site ont été réalisés avec l'aide de l'IA.

**En ligne : <https://wiki.walvix.xyz/>**

## Structure du dépôt

| Chemin | Contenu |
|---|---|
| `index.html` | La page, en français |
| `assets/css/`, `assets/js/` | Feuille de style et script |
| `assets/images/` | Photos, illustration, captures recadrées, favicon et image de partage |
| `fonts/` | Geist et JetBrains Mono, licence OFL |
| `CNAME`, `robots.txt`, `sitemap.xml` | Domaine et référencement |

Le site est en HTML, CSS et JavaScript, sans framework ni étape de build.

## Prévisualiser

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000/>.

## Déploiement

GitHub Pages publie la branche `main` sur le domaine indiqué dans `CNAME`.

## Contact

[LinkedIn](https://www.linkedin.com/in/lndr/) · [GitHub](https://github.com/WalV1x/)
