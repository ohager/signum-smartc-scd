---
title: Glossar
description: Die Begriffe, die in SmartC Studio und dieser Doku verwendet werden.
---

**Aktivierungsbetrag** — Das Minimum, das eine Transaktion tragen muss, damit ein
Contract läuft. Er bezahlt die Ausführung des Codes. Gesetzt mit
`#program activationAmount`.

**Assembly** — Die kompilierte Form eines Contracts, in AT-Instruktionen. Die
`.asm`-Datei.

**AT (Automated Transaction)** — Signums Name für einen Smart Contract und für die
Virtual Machine (CIYAM AT), die ihn ausführt.

**Block** — Ein Stapel von Transaktionen, der der Chain hinzugefügt wird, auf Signum
etwa alle vier Minuten. Im Simulator gibt es Blöcke nur, wenn du sie schmiedest.

**Code-Hash** — Ein Fingerabdruck des kompilierten Codes eines Contracts. Contracts
mit demselben Code haben denselben Code-Hash.

**Contract** — Siehe *Smart Contract*.

**Creator** — Das Konto, das einen Contract deployt hat.

**Data Stack** — Der Speicher eines Contracts: seine Variablen, Slot für Slot.

**Deployen** — Einen Contract auf der Blockchain veröffentlichen.

**Deploy-Parameter** — Ein Wert, der beim Deployen in den Speicher eines Contracts
geschrieben wird, etwa ein Eigentümer. In der Label Map markiert.

**Gas** — Informeller Name für die Kosten der Ausführung eines Contracts, gezählt in
Schritten.

**Gebühr** — Was eine Transaktion den Absender kostet, bezahlt an das Netzwerk.

**Haltepunkt** — Eine Zeile, in der der Simulator anhält, damit du den Zustand des
Contracts ansehen kannst.

**Inspector** — Der Teil des Studios, der den Live-Zustand deployter Contracts zeigt.

**Kompilieren** — SmartC-Quellcode in Assembly umwandeln.

**Konto** — Eine Identität auf der Blockchain mit einer ID (`S-…`, auf Testnet `TS-…`)
und einem Guthaben. Gesteuert durch eine Passphrase oder, bei einem Contract, durch
seinen Code.

**Label Map** — Eine `.labels.json`-Datei, die die Speicher-Slots und Map-Keys eines
Contracts benennt und ihnen Formate gibt.

**Ledger** — Das Verzeichnis der Konten, Guthaben und Transaktionen; im Simulator das
simulierte.

**Lint** — Automatische Prüfungen auf bekannte Schwachstellen in Code, der kompiliert.

**Mainnet** — Das Signum-Netzwerk, in dem SIGNA echten Wert haben.

**Map** — Der Key/Key/Value-Speicher eines Contracts, von außen lesbar.

**Methodencode** — Die Zahl am Anfang einer Nachricht, die dem Contract sagt, was er
tun soll.

**Nachricht** — Daten, die an eine Transaktion angehängt sind. Bei Contracts meist ein
Methodencode und Argumente.

**Passphrase** — Die geheimen Wörter, die ein Konto steuern.

**Planck** — Die kleinste Einheit von SIGNA: 1 SIGNA = 100 000 000 Planck.

**Runde** — Ein Lauf eines Contracts, vom Aufwachen bis zum Beenden oder Stoppen.
Auch: ein Arbeitsabschnitt des KI-Assistenten.

**Schmieden** — Einen Block erzeugen. Im Simulator: **⛏ Nächster Block**.

**Schritt** — Die Einheit der Ausführungskosten: 1 pro Instruktion, 10 pro API-Aufruf.

**Szenario** — Eine Liste von Transaktionen für den Simulator (`.scenario.json`).

**SIGNA** — Die Währung von Signum.

**Signum** — Die Blockchain, auf der SmartC-Contracts laufen.

**Simulator** — Der Teil des Studios, der einen Contract auf einer nachgebauten Chain
ausführt.

**Smart Contract** — Ein Programm, das auf der Blockchain in einem eigenen Konto lebt
und läuft, wenn Transaktionen es erreichen.

**SmartC** — Die C-ähnliche Sprache, in der Signum-Contracts geschrieben werden.

**Testbed** — Die Bibliothek, mit der Tests einen Contract auf einer simulierten Chain
ausführen (`signum-smartc-testbed`).

**Testnet** — Ein Signum-Netzwerk zum Ausprobieren; seine SIGNA sind kostenlos und
nichts wert.

**Transaktion** — Eine Übertragung von SIGNA, Token oder einer Nachricht von einem
Konto zu einem anderen.

**Wallet** — Software, die deine Passphrase verwahrt und Transaktionen signiert. Das
Studio arbeitet mit XT Wallet.

**Watchlist** — Eine `.inspect.json`-Datei, die deployte Contracts für den Inspector
auflistet.
