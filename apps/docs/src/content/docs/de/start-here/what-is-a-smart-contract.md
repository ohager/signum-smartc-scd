---
title: Was ist ein Smart Contract?
description: Konten, Transaktionen, SIGNA und Smart Contracts, von null erklärt.
---

Diese Seite erklärt die wenigen Ideen, die du brauchst, bevor du einen Contract
baust. Programmier- oder Blockchain-Kenntnisse sind nicht nötig.

## Ein gemeinsames Verzeichnis, das niemandem gehört {#a-shared-record-that-nobody-owns}

**Signum** ist eine Blockchain: ein Verzeichnis darüber, wem was gehört und wer wem
was geschickt hat, geführt von vielen Computern auf der ganzen Welt gleichzeitig.
Keine Firma betreibt es, und niemand kann das, was einmal hineingeschrieben wurde,
unbemerkt ändern.

Das Verzeichnis wächst in **Blöcken**. Etwa alle vier Minuten kommt ein neuer Block
hinzu, der alles enthält, was seit dem letzten passiert ist.

## Konten und SIGNA {#accounts-and-signa}

Um teilzunehmen, brauchst du ein **Konto**. Ein Konto hat eine ID (eine Adresse wie
`S-…`) und ein Guthaben in **SIGNA**, der Währung von Signum. Dein Konto steuerst du
mit einer **Passphrase**, einer Reihe geheimer Wörter. Wer die Passphrase kennt,
kontrolliert das Konto, deshalb gehört sie nie auf eine Website oder in einen Chat.

Eine **Wallet** verwahrt deine Passphrase und signiert in deinem Namen. SmartC Studio
arbeitet mit **XT Wallet**, einer Browser-Erweiterung.

## Transaktionen {#transactions}

Wenn du jemandem SIGNA schickst, erzeugst du eine **Transaktion**: von dir, an ihn,
dieser Betrag. Eine Transaktion kann auch eine **Nachricht** tragen, einen kurzen Text
oder Daten. Jede Transaktion kostet eine kleine **Gebühr**, die an das Netzwerk geht.

## Smart Contracts {#smart-contracts}

Ein **Smart Contract** ist ein Programm, das auf der Blockchain in einem eigenen Konto
lebt. Er hat ein Guthaben wie jedes Konto, aber niemand hält seine Passphrase. Nur
sein Code entscheidet, was er tut.

Ein Contract wacht auf, wenn eine Transaktion eintrifft. Er liest, wer sie gesendet
hat, wie viel und was die Nachricht sagt, tut, was sein Code vorgibt (sich etwas
merken, SIGNA irgendwohin senden) und legt sich wieder schlafen. Die Ausführung des
Codes kostet etwas SIGNA, das jede Transaktion mit ihrem **Aktivierungsbetrag**
bezahlt.

Weil der Code auf der Blockchain liegt, kann jeder prüfen, was ein Contract tun wird,
und niemand kann ihn danach ändern, nicht einmal die Person, die ihn geschrieben hat.
Das macht Contracts vertrauenswürdig, und deshalb ist Testen vor der Veröffentlichung
so wichtig.

## Testnet und Mainnet {#testnet-and-mainnet}

Signum hat zwei Netzwerke:

- **Mainnet**, wo SIGNA echten Wert haben;
- **Testnet**, eine Kopie zum Ausprobieren, in der SIGNA kostenlos und nichts wert sind.

Du baust und testest im Studio, deployst auf Testnet, um deinen Contract echt
auszuprobieren, und gehst erst danach auf Mainnet.

## Was SmartC und SmartC Studio sind {#what-smartc-and-smartc-studio-are}

Contracts auf Signum werden in **SmartC** geschrieben, einer Programmiersprache, die C
ähnelt. **SmartC Studio** ist der Ort, an dem du sie schreibst: Es prüft deinen Code,
führt Tests aus, simuliert die Blockchain, damit du deinem Contract bei der Arbeit
zusehen kannst, und veröffentlicht ihn, wenn du so weit bist.

## Weiter {#next}

Für den Anfang brauchst du keine weitere Theorie. Probier den
[Schnellstart](/de/quick-start/) aus: Er führt durch ein fertiges Beispiel. Wenn du
wissen willst, warum Contracts so funktionieren, wie sie funktionieren, lies
[Signum- & AT-Konzepte](/de/start-here/concepts/).
