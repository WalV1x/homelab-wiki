# Homelab – Liandro Gameiro da Silva

Site qui documente mon homelab Proxmox : architecture, matériel, services, filtrage DNS, sécurité et limites. Il s'adresse aux recruteurs et aux équipes IT, système et réseau. L'infrastructure et le site ont été réalisés avec l'aide de l'IA.

**En ligne : <https://wiki.walvix.xyz/>** · [English version](https://wiki.walvix.xyz/en/)

## Ce que le site montre

- Un hyperviseur Proxmox VE avec 11 conteneurs LXC
- Les accès publics par tunnels (Cloudflare, playit.gg) et l'administration à distance par VPN (Tailscale)
- Un serveur DNS filtrant sur une machine séparée (AdGuard Home)
- La supervision (Beszel) et les sauvegardes (Proxmox Backup Server)
- Les choix techniques, leurs limites et les évolutions prévues

## Structure du dépôt

| Chemin | Contenu |
|---|---|
| `index.html` | Page en français |
| `en/index.html` | Page en anglais, même structure et mêmes ancres |
| `assets/css/`, `assets/js/` | Feuille de style et script communs aux deux langues |
| `assets/fonts/` | IBM Plex Sans et IBM Plex Mono, licence OFL |
| `assets/images/` | Photos, captures, favicon et images de partage |
| `DESIGN.md` | Direction artistique : palette, typographie, composition, ton |
| `CLAUDE.md` | Consignes pour les modifications faites avec Claude Code |
| `CNAME`, `robots.txt`, `sitemap.xml` | Domaine et référencement |

Le site est en HTML, CSS et JavaScript, sans framework ni étape de build. Toute modification de contenu se fait dans les deux pages.

## Prévisualiser

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000/>.

## Déploiement

GitHub Pages publie la branche `main` sur le domaine indiqué dans `CNAME`.

## Contact

[LinkedIn](https://www.linkedin.com/in/lndr/) · [GitHub](https://github.com/WalV1x/)
