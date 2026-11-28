---
title: FAQ & Fehlerbehebung
description: Antworten auf häufige Fragen und Probleme.
---

## Projekte und Daten {#projects-and-data}

### Wo werden meine Projekte gespeichert? {#where-are-my-projects-stored}

In diesem Browser, auf diesem Computer. Nichts wird hochgeladen, solange du ein
Projekt nicht mit GitHub verknüpfst oder einen Contract deployst. Ein anderer
Browser, ein anderer Computer oder ein privates Fenster sieht deine Projekte nicht.
Siehe [Projekte & Dateien](/de/guides/projects-and-files/).

### Wie sichere ich ein Projekt? {#how-do-i-back-up-a-project}

Nutze **Herunterladen (zip)** auf dem Projektordner oder halte das Projekt per
[GitHub](/de/guides/github-sync/) synchron. Zum Wiederherstellen nutze **Importieren**
auf der Startseite und wähle das ZIP.

### Meine Projekte sind weg. {#my-projects-are-gone}

Das Löschen der Websitedaten des Browsers (Cookies und Websitedaten oder „Browserdaten
löschen“ für den gesamten Zeitraum) löscht sie, ebenso ein privates Fenster, sobald es
geschlossen wird. Hast du ein ZIP oder eine GitHub-Verknüpfung, importiere sie erneut.
Sichere regelmäßig: Das Studio ist in der Alpha-Phase.

## Schreiben und Kompilieren {#writing-and-compiling}

### Kompilieren ist ausgegraut. {#compile-is-greyed-out}

Der Contract hat einen Compilerfehler. Die Symbolleiste des Editors zeigt die
Meldung, und die Zeile ist rot markiert. Behebe ihn, und die Schaltfläche kommt
zurück.

### Der Compiler akzeptiert meinen Code, aber es gibt gelbe Warnungen. {#the-compiler-accepts-my-code-but-there-are-yellow-warnings}

Das sind Lint-Warnungen: Code, der funktioniert, aber eine bekannte Schwachstelle hat.
Fahre mit der Maus über die Markierung für den Grund und einen Korrekturvorschlag.
Siehe [Code schreiben](/de/guides/writing-code/#fix-lint-warnings).

### Wie hoch sollte der Aktivierungsbetrag sein? {#what-should-the-activation-amount-be}

Mindestens so hoch wie die Kosten der teuersten einzelnen Transaktion. Die
Gas-Analyse warnt, wenn er zu niedrig ist, und schlägt einen Wert vor. Siehe
[Den Aktivierungsbetrag bemessen](/de/guides/writing-code/#size-the-activation-amount).

## Testen und Simulieren {#testing-and-simulating}

### Mein Test schlägt mit Werten fehl, die ich nicht erwarte. {#my-test-fails-with-values-i-dont-expect}

Sieh dir nach dem Lauf die Werte am Ende jeder Zeile an und klicke darauf, um sie zu
untersuchen. Eine häufige Ursache: Der Betrag der Transaktion enthält nicht den
Aktivierungsbetrag, der Contract läuft für sie also nie. Beträge stehen in Planck
(`1_0000_0000n` = 1 SIGNA).

### Der Simulator sagt, die Runde sei vorbei, aber es passiert nichts mehr. {#the-simulator-says-the-round-is-over-but-nothing-more-happens}

Der Contract hat den aktuellen Block verarbeitet. Klicke auf **⛏ Nächster Block**, um
den nächsten zu schmieden, dann auf **▶ Starten**. Transaktionen kommen nur mit dem
Block an, für den sie geplant sind.

### Der Contract hat seine Zahlung noch nicht gesendet. {#the-contract-hasnt-sent-its-payment-yet}

Zahlungen, die ein Contract sendet, kommen mit dem nächsten Block an, sowohl im
Simulator als auch auf der Chain.

## Deployen {#deploying}

### Soll ich auf Testnet oder Mainnet deployen? {#should-i-deploy-to-testnet-or-mainnet}

Immer zuerst Testnet. Testnet-SIGNA sind kostenlos, und ein deployter Contract lässt
sich nicht ändern. Wechsle auf Mainnet, sobald der Contract auf Testnet getestet und
genutzt wurde.

### Das Studio sagt, es habe ein anderes Netzwerk erwartet. {#the-studio-says-it-expected-another-network}

XT Wallet ist mit einem Node eines anderen Netzwerks verbunden als dem, das du
gewählt hast. Wechsle den Node in XT Wallet oder verbinde dich im Studio mit dem
anderen Netzwerk.

### Mein Contract wird direkt nach dem Deployen nicht gefunden. {#my-contract-isnt-found-right-after-deploying}

Er existiert, sobald seine Transaktion in einem Block ist, meist innerhalb weniger
Minuten. Der Inspector sagt das ebenfalls, und **Erneut versuchen** prüft noch
einmal.

### Mein Contract ist zu groß zum Deployen. {#my-contract-is-too-large-to-deploy}

Oberhalb von 10 KiB lässt sich ein Contract nicht deployen; mach ihn kleiner. Zwischen
8 und 10 KiB kann XT Wallet ihn nicht signieren, und das Studio braucht stattdessen
deine Passphrase. Siehe [Große Contracts](/de/guides/deploying/#large-contracts).

## KI-Assistent {#ai-assistant}

### Der Assistent verbindet sich nicht. {#the-assistant-wont-connect}

Prüfe, ob dein Agent läuft, ob der Port im Verbinden-Dialog mit dem des Relays
übereinstimmt und ob nur ein Studio-Tab verbunden ist. Der
[Abschnitt zur Fehlerbehebung](/de/guides/ai-assistant/#troubleshooting) der
Assistenten-Anleitung behandelt die Fehlermeldungen.

## Immer noch nicht weiter? {#still-stuck}

Melde ein Problem oder frag auf
[GitHub](https://github.com/ohager/signum-smartc-scd/issues).
