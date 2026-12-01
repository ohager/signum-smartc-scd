---
title: Dein erster Contract in 15 Minuten
description: Schreibe, teste, simuliere und deploye einen Contract auf Testnet mit SmartC Studio.
---

In diesem Schnellstart führst du einen kleinen, fertigen Contract, das **Tip Jar**
(Trinkgeldglas), durch die vier Schritte, die jeder Contract in SmartC Studio
durchläuft: **Schreiben**, **Testen**, **Simulieren** und **Deployen**. Du musst
selbst keinen Code schreiben; es geht darum zu sehen, wie die Teile zusammenspielen.

## Was du baust {#what-youll-build}

Das Tip Jar ist ein Contract, dem jeder SIGNA als Trinkgeld schicken kann. Er merkt
sich, wie viel jeder Absender gegeben hat und wie viel insgesamt eingegangen ist. Das
Konto, das ihn deployt hat, der **Creator**, kann die Trinkgelder abholen, indem es
ihm eine Nachricht schickt.

## Was du brauchst {#what-you-need}

- Einen Desktop-Browser. SmartC Studio läuft komplett im Browser; es muss nichts
  installiert werden, und deine Projekte werden in diesem Browser gespeichert.
- **Nur für den letzten Schritt (Deployen):** die Browser-Erweiterung XT Wallet mit
  einem Konto auf **Testnet** und ein paar Test-SIGNA. Testnet-SIGNA sind kostenlos
  und nichts wert, du kannst dort also kein echtes Geld verlieren. Die
  [Signum-Dokumentation](https://docs.signum.network/signum) erklärt, wie du eine
  Wallet und ein Konto einrichtest.

Die ersten drei Schritte kannst du ganz ohne Wallet erledigen.

## Schreiben {#write}

1. Öffne [SmartC Studio](https://smartc-studio.signum-network.dev).
2. Klicke auf **Neues Projekt**. Wähle als **Projekttyp** **Mit einem Beispiel
   starten (Tip Jar)**, gib dem Projekt einen Namen mit mindestens 4 Zeichen und
   klicke auf **Erstellen**.

   Das Studio legt vier Dateien an und öffnet den Contract, `tip-jar.smart.c`:

   | Datei                   | Was es ist                                 |
   | ----------------------- | ------------------------------------------ |
   | `tip-jar.smart.c`       | Der Contract, geschrieben in SmartC        |
   | `tip-jar.test.ts`       | Unit-Tests für den Contract                |
   | `tip-jar.scenario.json` | Eine Liste von Transaktionen für den Simulator |
   | `README.md`             | Eine kurze Beschreibung des Projekts       |

3. Lies den Contract durch. Die Kommentare erklären jeden Teil. Drei Ideen sind am
   wichtigsten.

   **Jede Transaktion führt den Contract aus.** Der Contract verlangt einen
   Aktivierungsbetrag von 0,25 SIGNA. Jede Transaktion an ihn muss mindestens so viel
   enthalten, das bezahlt die Ausführung des Codes. Was darüber hinausgeht, ist das
   Trinkgeld:

   ```c
   #program activationAmount 0_2500_0000
   ```

   **Der Contract verarbeitet seine Transaktionen nacheinander.** `main()` läuft in
   einer Schleife, bis keine Transaktion mehr übrig ist. Eine Transaktion mit einem
   Betrag wird als Trinkgeld verbucht; eine, deren Nachricht mit `1` (`WITHDRAW`)
   beginnt, ist eine Auszahlungsanfrage:

   ```c
   while ((currentTx.txId = getNextTx()) != 0) {
       currentTx.sender = getSender(currentTx.txId);
       currentTx.amount = getAmount(currentTx.txId);
       readMessage(currentTx.txId, 0, currentTx.message);

       if (currentTx.amount > 0) {
           recordTip();
       }
       if (currentTx.message[0] == WITHDRAW) {
           withdraw();
       }
   }
   ```

   **Nur der Creator bekommt Geld.** `withdraw()` ignoriert alle anderen. Ein Contract
   wirft keine Fehler; er tut einfach nichts:

   ```c
   if (currentTx.sender != creator) {
       return;
   }
   ```

4. Fahre mit der Maus über eine eingebaute Funktion wie `getNextTx`, um ihre
   Dokumentation zu lesen. Fehler und Warnungen werden beim Tippen im Editor
   markiert; das Tip Jar hat keine.
5. Klicke auf **Kompilieren** (oder drücke <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>,
   auf dem Mac <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>). Das Studio bestätigt mit „Smart
   Contract erfolgreich kompiliert — Assembly-Datei erstellt!“ und schreibt
   `tip-jar.asm` neben den Contract. Das ist der Code, der auf der Blockchain läuft.

Oben rechts siehst du die Workflow-Leiste: **Schreiben ✓ kompiliert**, dann **Testen**,
**Simulieren** und **Deployen**. Sie zeigt, wo dein Projekt steht, und du kannst jeden
Schritt anklicken, um dorthin zu springen.

## Testen {#test}

Tests prüfen, ob der Contract tut, was er soll, in Sekundenbruchteilen und ohne
Blockchain.

1. Klicke in der Workflow-Leiste auf **Testen**. Die Seite **Tests** öffnet sich und
   führt die Tests des Projekts aus. Alle drei Tests bestehen:
   - _records each tip per sender and in total_
   - _pays the unpaid tips to the creator on withdraw_
   - _ignores a withdraw from anyone but the creator_

   Die Leiste zeigt jetzt **Testen ✓ 3 grün**.

2. Klicke auf `tip-jar.test.ts`, um die Datei zu öffnen.

3. Sieh dir den ersten Test an. Er sendet Transaktionen an einen frisch deployten
   Contract und prüft dann das Ergebnis:

   ```ts
   it("records each tip per sender and in total", () => {
     const testbed = run([tip(1, ALICE, 2n), tip(2, BOB, 1n), tip(3, ALICE, 5n)]);

     expect(testbed.getContractMapValue(TIPS_BY_SENDER, ALICE)).toBe(7n * SIGNA);
     expect(testbed.getContractMapValue(TIPS_BY_SENDER, BOB)).toBe(1n * SIGNA);
     expect(testbed.getContractMemoryValue("totalTips")).toBe(8n * SIGNA);
   });
   ```

   Alice gibt erst 2 und dann 5 SIGNA, Bob gibt 1: Alices Summe ist 7, das Glas
   enthält 8.

4. **Probier aus, ihn kaputt zu machen.** Ändere `7n * SIGNA` in `6n * SIGNA` und
   klicke erneut auf **Ausführen**. Der Test schlägt fehl und zeigt den Wert, den der
   Contract wirklich hält. Ändere es zurück.

:::tip
Nach einem Lauf zeigt das Studio die Werte des Contracts neben dem Testcode an
(„Werte aus: …“). Oft ist das der schnellste Weg zu sehen, was schiefgelaufen ist.
:::

## Simulieren {#simulate}

Der Simulator führt den Contract auf einer nachgebauten Blockchain aus, Block für
Block, damit du ihm bei der Arbeit zusehen kannst.

1. Klicke in der Workflow-Leiste auf **Simulieren**. Das Szenario
   `tip-jar.scenario.json` ist bereits ausgewählt. Es enthält vier Transaktionen:
   Alice (Konto 1001) gibt in Block 1 2 SIGNA, Bob (1002) in Block 2 1 SIGNA, Alice
   in Block 3 5 SIGNA, und in Block 4 sendet der Creator (555) die Auszahlungsnachricht.
2. Klicke auf **▶ Starten**. Der Contract verarbeitet die Transaktionen von Block 1,
   bis die Runde vorbei ist; der Status lautet **beendet**.
3. Öffne rechts **Contract-Status → Variablen**. `totalTips` und `unpaidTips` zeigen
   jetzt Alices erstes Trinkgeld: `200000000`, das sind 2 SIGNA in Planck, der
   kleinsten Einheit (1 SIGNA = 1_0000_0000).
4. Klicke auf **⛏ Nächster Block**, um Block 2 zu schmieden, dann auf **▶ Starten**,
   um ihn auszuführen. Mach dasselbe für Block 3 und 4 und beobachte nach jedem Block
   die Variablen.
5. Prüfe das Ergebnis: `totalTips` ist `800000000` (8 SIGNA) und `unpaidTips` ist `0`,
   weil der Creator die Trinkgelder in Block 4 abgeholt hat.
   Der Tab **Maps** zeigt die Map `TIPS_BY_SENDER` (`key1 1`): Alice (1001) hat
   insgesamt `700000000` gegeben, Bob (1002) `100000000`.
6. Klicke noch einmal auf **⛏ Nächster Block** und öffne **Ledger-Status**: Die
   Zahlung, die der Contract gesendet hat, kommt mit diesem Block an. Das Konto des
   Creators (555) hatte anfangs 100 SIGNA, hat 0,25 SIGNA für die Auszahlungsanfrage
   bezahlt und die 8 SIGNA Trinkgeld erhalten, es hält jetzt also 107,75 SIGNA
   (`10775000000` Planck).

Um an einer bestimmten Zeile anzuhalten, klicke auf ihre Zeilennummer, um einen
Haltepunkt zu setzen, und gehe mit **Schritt** den Code Anweisung für Anweisung durch.
**⟳ Zurücksetzen** beginnt von vorn.

## Deployen {#deploy}

Beim Deployen wird der Contract auf der Signum-Blockchain veröffentlicht. **Ein
deployter Contract lässt sich nicht ändern**, deploye also immer zuerst auf Testnet.

1. Klicke unten links auf **Wallet verbinden** und wähle **Mit Testnet verbinden**.
   Bestätige die Verbindung in XT Wallet, die auf einen Testnet-Node eingestellt sein
   muss.
2. Klicke in der Workflow-Leiste auf **Deployen**. Die Deploy-Seite zeigt eine
   **Contract-Übersicht**: die Code-Größe und die Mindestgebühr fürs Deployen.
3. Lass unter **Deployment-Einstellungen** die Werte, wie sie sind: Der
   Aktivierungsbetrag kommt aus dem Contract (0,25 SIGNA), und die
   Transaktionsgebühr ist das nötige Minimum.
4. Klicke auf **Contract deployen** und bestätige die Transaktion in XT Wallet.
5. Das Studio meldet **Deployment erfolgreich!** mit der Transaktions-ID. Der Pfeil
   daneben öffnet die Transaktion im Testnet-Explorer; **Inspizieren** öffnet den
   Contract im Inspector des Studios. Der Contract geht live, sobald die Transaktion in
   einen Block aufgenommen wurde, meist innerhalb weniger Minuten.

Um ihn auszuprobieren, sende deinem Contract aus XT Wallet ein Trinkgeld: einen
beliebigen Betrag über 0,25 SIGNA.

:::caution
Mainnet verwendet echte SIGNA. Deploye erst dorthin, wenn du den Contract gründlich
getestet hast, auch auf Testnet.
:::

## Ergebnis {#result}

Du hast einen Contract durch alle vier Schritte geführt: Du hast ihn gelesen und
kompiliert, sein Verhalten mit Tests belegt, ihm im Simulator Block für Block beim
Laufen zugesehen und ihn auf Testnet deployt.

## Weiter {#next}

- [Signum- & AT-Konzepte für Entwickler](/de/start-here/concepts/): was Aktivierung,
  Gebühren, Nachrichten und Maps wirklich sind.
- [Code schreiben](/de/guides/writing-code/): der Editor, Kompilieren, Linting und
  Gas-Analyse.
- [Testen](/de/guides/testing/): eigene Tests schreiben.
- [Simulieren & Debuggen](/de/guides/simulating/): Szenarien, Haltepunkte und der
  Inspector.
- [Deployen](/de/guides/deploying/): Parameter, Deployment per Referenz und große
  Contracts.
