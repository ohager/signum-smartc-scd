---
title: Selbst hosten
description: "SmartC Studio auf dem eigenen Computer oder Server betreiben, mit npx oder Docker."
---

## Wofür das gut ist {#what-this-is-for}

SmartC Studio läuft normalerweise unter
[smartc-studio.signum-network.dev](https://smartc-studio.signum-network.dev). Du kannst
dasselbe Studio aber auch selbst betreiben: auf deinem eigenen Computer, damit du nicht
von der gehosteten Seite abhängst, oder auf einem Server für dein Team.

## So funktioniert's {#how-it-works}

- **Ausgeliefert werden nur Dateien.** Das Studio ist eine Webseite, die vollständig in
  deinem Browser läuft. Wer sie ausliefert, die gehostete Seite oder dein eigener
  Computer, gibt nur ihre Dateien heraus und sieht deine Projekte nie.
- **Projekte liegen im Browser, je Adresse.** Dein Browser speichert Projekte und
  Einstellungen für jede Adresse getrennt. Projekte, die du unter
  `http://localhost:6880` anlegst, erscheinen weder im gehosteten Studio noch unter
  einem anderen Port, und umgekehrt. Zum Umziehen nutzt du ZIP-Export und -Import oder
  den GitHub-Sync; siehe
  [Projekte sichern und verschieben](/de/guides/projects-and-files/#back-up-and-move-projects).
- **Immer derselbe Port.** Beide Wege unten nutzen Port 6880, du siehst also dieselben
  Projekte, egal welchen du nimmst.
- **Nodes und Wallets wie gewohnt.** Das selbst gehostete Studio spricht mit denselben
  Signum-Nodes und mit deiner Wallet wie das gehostete.

## Mit npx starten {#run-it-with-npx}

Du brauchst Node.js 20 oder neuer.

```bash
npx @smartc-studio/studio
```

Das Studio öffnet sich in deinem Browser unter `http://localhost:6880`. Beende es mit
Strg+C.

| Option | Bewirkt |
|---|---|
| `--port <n>` | nutzt einen anderen Port (oder `PORT`) |
| `--host <addr>` | lauscht auf einer anderen Adresse (oder `HOST`) |
| `--no-open` | öffnet den Browser nicht |

## Mit Docker starten {#run-it-with-docker}

```bash
docker run -d --name smartc-studio -p 127.0.0.1:6880:8080 --restart unless-stopped ghcr.io/ohager/smartc-studio
```

Öffne dann `http://localhost:6880`. Der Container liefert nur die Dateien des Studios
aus und braucht daher kein Volume: Deine Projekte bleiben im Browser.

Um das Image selbst zu bauen, aus einem Checkout des
[Repositorys](https://github.com/ohager/signum-smartc-scd):

```bash
docker compose -f apps/studio/docker/compose.yml up -d --build
```

## Von anderen Rechnern erreichbar machen {#reach-it-from-other-machines}

Standardmäßig lauschen beide Wege nur auf deinem eigenen Computer. Um das Studio für
dein Netzwerk zu öffnen, starte npx mit `--host 0.0.0.0` oder veröffentliche den Port
des Containers ohne `127.0.0.1:`. Setze dann HTTPS davor, zum Beispiel mit einem
Reverse Proxy: Browser bieten manche Funktionen, die das Studio braucht, etwa die
Zwischenablage und Kryptografie, nur sicheren Seiten an, und einfaches HTTP gilt nur auf
`localhost` als sicher.

## Mit dem KI-Assistenten {#with-the-ai-assistant}

Das Relay akzeptiert ohne weitere Angabe nur das gehostete Studio. Der Verbinden-Dialog
merkt, dass das Studio unter einer anderen Adresse läuft, und ergänzt die angezeigten
Befehle um `--allow-origin`. Siehe
[Port und Origins](/de/guides/ai-assistant/#port-and-origins).

## Aktualisieren {#update}

- **npx:** starte es einmal mit `npx @smartc-studio/studio@latest`.
- **Docker:** führe `docker pull ghcr.io/ohager/smartc-studio` aus, entferne den
  Container mit `docker rm -f smartc-studio` und starte ihn mit dem `docker run`-Befehl
  von oben neu.

Deine Projekte sind davon nicht betroffen: Sie liegen im Browser.
