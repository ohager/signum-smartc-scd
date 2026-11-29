---
title: Auto-hébergement
description: "Faire tourner SmartC Studio sur votre propre ordinateur ou serveur, avec npx ou Docker."
---

## À quoi ça sert {#what-this-is-for}

SmartC Studio tourne habituellement sur
[smartc-studio.signum-network.dev](https://smartc-studio.signum-network.dev). Vous
pouvez aussi faire tourner le même Studio vous-même : sur votre propre ordinateur, pour
ne pas dépendre du site hébergé, ou sur un serveur pour votre équipe.

## Comment ça marche {#how-it-works}

- **Seuls des fichiers sont servis.** Le Studio est une page web qui tourne entièrement
  dans votre navigateur. Celui qui la sert, le site hébergé ou votre propre ordinateur,
  ne fait que distribuer ses fichiers et ne voit jamais vos projets.
- **Les projets vivent dans le navigateur, par adresse.** Votre navigateur conserve les
  projets et les réglages séparément pour chaque adresse. Les projets créés sur
  `http://localhost:6880` n'apparaissent ni dans le Studio hébergé ni sur un autre
  port, et inversement. Pour déplacer des projets, utilisez l'export et l'import ZIP ou
  la synchronisation GitHub ; voir
  [Sauvegarder et déplacer des projets](/fr/guides/projects-and-files/#back-up-and-move-projects).
- **Toujours le même port.** Les deux méthodes ci-dessous utilisent le port 6880 : vous
  voyez donc les mêmes projets, quelle que soit celle que vous utilisez.
- **Nœuds et portefeuilles comme d'habitude.** Le Studio auto-hébergé parle aux mêmes
  nœuds Signum et à votre portefeuille, exactement comme le Studio hébergé.

## Lancer avec npx {#run-it-with-npx}

Il vous faut Node.js 20 ou plus récent.

```bash
npx @smartc-studio/studio
```

Le Studio s'ouvre dans votre navigateur sur `http://localhost:6880`. Arrêtez-le avec
Ctrl+C.

| Option | Effet |
|---|---|
| `--port <n>` | utilise un autre port (ou `PORT`) |
| `--host <addr>` | écoute sur une autre adresse (ou `HOST`) |
| `--no-open` | n'ouvre pas le navigateur |

## Lancer avec Docker {#run-it-with-docker}

```bash
docker run -d --name smartc-studio -p 127.0.0.1:6880:8080 --restart unless-stopped ghcr.io/ohager/smartc-studio
```

Ouvrez ensuite `http://localhost:6880`. Le conteneur ne sert que les fichiers du Studio
et n'a donc besoin d'aucun volume : vos projets restent dans le navigateur.

Pour construire l'image vous-même, depuis une copie du
[dépôt](https://github.com/ohager/signum-smartc-scd) :

```bash
docker compose -f apps/studio/docker/compose.yml up -d --build
```

## Le rendre accessible depuis d'autres machines {#reach-it-from-other-machines}

Par défaut, les deux méthodes n'écoutent que sur votre propre ordinateur. Pour ouvrir le
Studio à votre réseau, lancez npx avec `--host 0.0.0.0`, ou publiez le port du
conteneur sans `127.0.0.1:`. Placez ensuite HTTPS devant, par exemple avec un reverse
proxy : les navigateurs ne proposent certaines fonctions dont le Studio a besoin, comme
le presse-papiers et la cryptographie, qu'aux pages sécurisées, et le HTTP simple n'est
considéré comme sécurisé que sur `localhost`.

## Avec l'assistant IA {#with-the-ai-assistant}

Sauf indication contraire, le relais n'accepte que le Studio hébergé. La boîte de
dialogue de connexion remarque que le Studio tourne à une autre adresse et ajoute
`--allow-origin` aux commandes qu'elle affiche. Voir
[Port et origines](/fr/guides/ai-assistant/#port-and-origins).

## Mettre à jour {#update}

- **npx :** lancez-le une fois avec `npx @smartc-studio/studio@latest`.
- **Docker :** exécutez `docker pull ghcr.io/ohager/smartc-studio`, supprimez le
  conteneur avec `docker rm -f smartc-studio`, puis relancez-le avec la commande
  `docker run` ci-dessus.

Vos projets ne sont pas touchés : ils vivent dans le navigateur.
