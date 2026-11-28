---
title: Datenschutz
description: "SmartC Studio und diese Doku erfassen nichts über dich: keine Konten, keine Analyse, keine Cookies, kein Tracking."
---

**Kurz gesagt: Wir erfassen nichts.** SmartC Studio und diese Dokumentation haben
keine Benutzerkonten, keine Analyse, kein Tracking, keine Werbung und keine Cookies.
Deine Projekte bleiben in deinem Browser. Diese Seite erklärt im Detail, was mit
deinen Daten passiert, damit du es selbst nachprüfen kannst.

_Zuletzt geändert: 28. November 2026._

## Was in deinem Browser bleibt {#what-stays-in-your-browser}

Das Studio läuft komplett in deinem Browser. Alles, was du erstellst oder
einstellst, liegt dort im eigenen Speicher deines Browsers und sonst nirgends:

- deine Projekte und Dateien (IndexedDB für die Inhalte, localStorage für die Dateiliste);
- deine Einstellungen: Farbklima, Sprache, Layout, Inspector-Netzwerke (localStorage);
- dein GitHub-Token, falls du [GitHub-Sync](/de/guides/github-sync/) nutzt (localStorage).

Nichts davon wird an uns gesendet, denn es gibt kein „uns“, an das es gehen könnte:
Das Studio hat keinen eigenen Server. Wenn du die Websitedaten des Studios in deinem
Browser löschst, ist alles weg. Exportiere oder synchronisiere deshalb Projekte, die
du behalten willst.

## Mit wem dein Browser spricht und warum {#what-your-browser-talks-to-and-why}

Das Studio und diese Doku sind statische Websites. Wie jede Website werden sie von
einem Host ausgeliefert, und einige Funktionen sprechen mit Diensten, die du selbst
wählst. Das sind alle:

| Wer | Wann | Was sie erhalten |
|---|---|---|
| **Vercel** (hostet das Studio und die Doku) | wenn du eine Seite lädst | deine IP-Adresse und die üblichen Anfragedaten (Browser, Seite), wie jeder Webserver. Wir nutzen die Analyse von Vercel nicht und sehen oder speichern diese Logs nicht. |
| **Signum-Nodes** | wenn du eine Wallet verbindest, deployst, einen Contract inspizierst oder Deployments prüfst | die Anfragen dafür: deine Konto-ID, Contract-IDs, Transaktionen. Welcher Node, entscheidest du: der deiner Wallet, ein öffentlicher Standard-Node (`europe.signum.network`, `europe3.testnet.signum.network`), dein eigener oder die [Sandbox](/de/guides/sandbox/) auf deinem Computer. |
| **GitHub** (`api.github.com`) | nur wenn du GitHub-Sync nutzt | dein Token und die Repository-Inhalte, die du pushst oder pullst. |
| **Das Relay des KI-Assistenten** | nur wenn du den [KI-Assistenten](/de/guides/ai-assistant/) verbindest | es läuft auf deinem eigenen Computer (`127.0.0.1`); was es weitergibt, hängt vom KI-Tool ab, das du daran anschließt. |

Schriften sind im Studio und in der Doku mitgeliefert, deshalb sieht kein
Schriftdienst deinen Besuch. Links auf andere Seiten (der Block-Explorer, GitHub, die
Dokumentation von Signum) führen dich nur dorthin, wenn du sie anklickst.

## Deine Wallet und Passphrasen {#your-wallet-and-passphrases}

Deine Wallet (XT Wallet) hält deine Schlüssel; das Studio sieht sie nie. Es bereitet
Transaktionen vor, und die Wallet bittet dich um Bestätigung.

Die einzige Ausnahme ist das Deployment eines großen Contracts (8 bis 10 KiB), den XT
Wallet nicht signieren kann. Dabei sendet das Studio die Passphrase, die du eingibst,
aus deinem Browser direkt an den Signum-Node, mit dem deine Wallet verbunden ist, und
dieser signiert die Transaktion. Sie erreicht den Host des Studios **nie**, wird nicht
gespeichert und vom Studio nicht protokolliert. Siehe
[Wohin deine Passphrase geht](/de/guides/deploying/#where-your-passphrase-goes).

## Die Smart Contracts, die du deployst {#the-smart-contracts-you-deploy}

Eine Blockchain ist von Natur aus öffentlich. Alles, was du auf Signum deployst, und
jede Transaktion, die du sendest, ist für alle sichtbar, für immer, und lässt sich
nicht löschen. Das liegt in der Natur des Netzwerks, das Studio kann daran nichts
ändern.

## Fragen {#questions}

Frag in den [GitHub-Issues](https://github.com/ohager/signum-smartc-scd/issues) des
Projekts. Wenn sich diese Richtlinie ändert, ist die Änderung in der öffentlichen
Historie des Projekts sichtbar, und das Datum oben wird aktualisiert.
