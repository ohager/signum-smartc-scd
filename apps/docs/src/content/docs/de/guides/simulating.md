---
title: Simulieren & Debuggen
description: Geh deinen Contract auf einer simulierten Chain mit Szenarien und Haltepunkten Schritt für Schritt durch — und inspiziere Contracts, die schon deployt sind.
---

## Wofür das gut ist {#what-this-is-for}

Deinem Contract bei der Arbeit zusehen: ihn Block für Block auf einer nachgebauten
Blockchain laufen lassen, in jeder Zeile anhalten, jede Variable ansehen und sehen,
was er sendet. Und, sobald er deployt ist, den echten Contract auf der Chain ansehen.

## So funktioniert's {#how-it-works}

- Dein Contract läuft in einer **erfundenen Signum-Chain** im Browser. Im echten
  Netzwerk passiert nichts.
- Ein **Szenario** liefert die Transaktionen, die ihn anstoßen: wer was sendet, in
  welchem Block.
- **Blöcke gibt es nur, wenn du sie schmiedest**; das macht **⛏ Nächster Block**.
  Jeder Block stellt die für ihn geplanten Transaktionen zu, und der Contract läuft.
- **Haltepunkte** stoppen den Contract in einer Zeile; **Schritt** geht eine
  Quellzeile weiter.

## Den Simulator öffnen {#open-the-simulator}

Klicke in der Workflow-Leiste auf **Simulieren**. Wähle oben in der Liste **Szenario**
ein Szenario. Ein Projekt ohne Szenario bietet zwei Wege hinein: **Erstes Szenario
anlegen** oder **Eingebauten Standard verwenden**, eine einzelne
Aktivierungstransaktion, die reicht, um den Start des Contracts zu beobachten.

**+ Neu** legt ein weiteres Szenario für diesen Contract an.

## Ein Szenario schreiben {#write-a-scenario}

Ein Szenario ist eine `.scenario.json`-Datei. Ihre Transaktionen haben das eigene Format des Simulators, deshalb läuft dieselbe Datei auch in einem Test (siehe unten).

```json
{
  "version": 3,
  "accounts": [
    { "id": "1001", "balance": "100_0000_0000", "label": "alice" },
    { "id": "555", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "blockheight": 0, "sender": "1001", "recipient": "1", "amount": "2_2500_0000" },
    { "blockheight": 1, "sender": "555", "recipient": "1", "amount": "2500_0000", "messageArr": ["1"] }
  ]
}
```

| Feld           | Bedeutung                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------- |
| `transactions` | Was passiert: `blockheight` (ab 0), `sender`, `recipient`, `amount`                           |
| `messageArr`   | Optional: die Nachricht als Zahlen, z. B. `["2", "100"]` für Methode 2 mit dem Argument 100   |
| `messageText`  | Optional: eine Textnachricht                                                                  |
| `messageHex`   | Optional: die Nachricht als Hex, 8 Byte pro Zahl, niederwertigstes Byte zuerst                |
| `txid`         | Optional: eine feste Transaktions-ID; sonst zufällig                                          |
| `accounts`     | Optional: Startguthaben in Planck (1 SIGNA = `1_0000_0000`), damit kein Guthaben negativ wird. Ein `label` benennt das Konto in der Tabelle; ohne `balance` benennt es nur |
| `creator`      | Optional: das Konto, das den Contract bereitstellt; sonst `555`                               |
| `contractId`   | Optional: die ID des Contracts (siehe unten)                                                  |
| `initializers` | Optional: Werte für die `TESTBED_`-Defines des Contracts, wie in Tests                        |

Zahlen werden als Strings geschrieben, `_` als Trennzeichen ist erlaubt. Der Editor prüft die Datei beim Tippen und simuliert kein Szenario, das er nicht lesen kann; **Simulieren** in der Symbolleiste des Szenario-Editors führt es aus.

Der Contract bekommt die ID aus `contractId`, sonst den `recipient`, den alle Transaktionen gemeinsam haben, sonst `999`. Gehen Transaktionen an verschiedene Empfänger, etwa eine Zahlung an ein anderes Konto, setze `contractId`. Dateien im älteren Format (`"version": 2`, mit `block` ab 1) werden weiterhin geladen.

`initializers` folgen den Regeln des Testbeds: Eine JSON-Zahl ist eine Zahl, ein String ist Text mit höchstens 8 Zeichen. Konto-IDs sind oft zu groß für eine JSON-Zahl; schreibe sie als String mit `n` am Ende, etwa `"12345678901234567890n"`.

### Als Tabelle bearbeiten {#edit-it-as-a-table}

Der Szenario-Editor öffnet ein Szenario als Tabelle; **JSON** in seiner Werkzeugleiste zeigt die Datei selbst, **Tabelle** führt zurück.

- Eine Zeile pro Transaktion: Block (ab 1 gezählt, wie im Simulator), Absender, Empfänger, Betrag in SIGNA, Nachricht und ein **?** für die Beschreibung: Fahre darüber, um den ganzen Text zu lesen, klicke darauf, um ihn zu bearbeiten.
- Die Nachricht erscheint als Seiten mit je vier Zahlen, so wie der Contract sie liest. Ein Klick auf `dec` über einer Zelle zeigt sie als `hex` oder `text`; was du eintippst, wird in diesem Format gelesen. Die erste Zahl zeigt den Namen der Methode aus den `#define`s des Contracts, und der Pfeil daneben wählt eine Methode.
- Ein `label` in `accounts` benennt ein Konto überall, wo seine ID erscheint; creator und Contract sind schon benannt. Ein Konto mit `label` und ohne `balance` bekommt kein Startguthaben.
- `//`-Kommentarzeilen direkt über einer Transaktion sind ihre Beschreibung; wenn du die Beschreibung änderst, werden diese Zeilen neu geschrieben.
- Jede Änderung wird sofort gespeichert und betrifft nur das, was du geändert hast: Kommentare, Abstände und die Schreibweise der Zahlen bleiben, wie sie sind.

Die Tabelle liest JSON mit Kommentaren. Eine Datei mit anderer JSON5-Syntax, etwa Schlüsseln ohne Anführungszeichen, öffnet in der JSON-Ansicht. Eine Datei im älteren Format (`"version": 2`) wird nur angezeigt; **Auf v3 umstellen** schreibt sie ins aktuelle Format um und behält ihre Kommentare.

### Dieselbe Datei in einem Test verwenden {#use-the-same-file-in-a-test}

Importiere das Szenario in einem Test und gib seine Transaktionen an das Testbed:

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

Das Testbed nummeriert Contracts ab `1`, ein Szenario für einen Test wie diesen sendet also an `"recipient": "1"`. Mit `loadContract(code, { contractId: 999n })` nimm `"999"`.

## Ausführen und Schritt für Schritt gehen {#run-and-step}

| Steuerung            | Was sie tut                                                          |
| -------------------- | -------------------------------------------------------------------- |
| **▶ Starten / Fortsetzen** | Läuft bis zu einem Haltepunkt oder bis die Runde vorbei ist    |
| **Schritt**          | Geht eine Quellzeile weiter                                          |
| **Instruktion**      | Geht eine AT-Instruktion weiter (in der `asm`-Ansicht)               |
| **⛏ Nächster Block** | Schmiedet den nächsten Block und stellt seine Transaktionen zu       |
| **⟳ Zurücksetzen**   | Beginnt das Szenario von vorn                                        |

Die Symbolleiste zeigt den aktuellen Block, den Status (**bereit**, **läuft**,
**gestoppt**, **beendet** oder **Fehler**), die bisherigen Schritte und die aktuelle
Zeile. Ist eine Runde vorbei, schmiede den nächsten Block und drücke erneut
**▶ Starten**, um ihn auszuführen.

Wechsle zwischen **source** und **asm**, um den Contract in SmartC oder in der
kompilierten AT-Assembly zu verfolgen.

### Haltepunkte {#breakpoints}

Klicke auf eine Zeilennummer, um einen Haltepunkt zu setzen oder zu entfernen. Das
Panel **Haltepunkte** listet sie auf.

## Hineinschauen {#look-inside}

**Contract-Status** rechts hat diese Tabs:

- **Variablen**: jede Contract-Variable und ihr aktueller Wert. Struct-Felder
  erscheinen als `struct_field`. **Interna anzeigen** fügt die Hilfsvariablen des
  Compilers hinzu.
- **Register**: die AT-Register A und B.
- **Maps**: die Map-Einträge des Contracts, nach `key1` gruppiert, jeder `key2` mit
  seinem Wert. Enthalten ist auch, was der laufende Block bisher geschrieben hat; ein
  Wert, den ein Schritt ändert, blinkt kurz auf.
- **Beobachten**: nur die Variablen, die du auswählst.
- **Gesendet**: die Transaktionen, die der Contract gesendet hat, mit Empfänger und
  Betrag.

**Ledger-Status** zeigt die simulierte Chain: jedes Konto mit seinem Guthaben
(einschließlich des Contracts und der gezahlten Gebühren) und jede bisherige
Transaktion. Zahlungen, die der Contract sendet, kommen mit dem nächsten Block an.

Die Pop-out-Schaltfläche öffnet in einem eigenen Tab ein **Live-Debug-Dashboard**,
praktisch auf einem zweiten Bildschirm.

:::tip
Ein Test kann seine Transaktionen an den Simulator übergeben: Wähle den Test im
Test-Editor und klicke auf **Simulieren**. Siehe
[Testen](/de/guides/testing/#step-through-what-a-test-did).
:::

## Einen deployten Contract inspizieren {#inspect-a-deployed-contract}

Sobald ein Contract auf der Chain liegt, zeigt der **Inspector** seinen Live-Zustand.
Erstelle ein Projekt **Smart Contract(s) untersuchen** (oder füge eine Datei
**Inspektions-Watchlist** hinzu) und klicke auf **Contract hinzufügen**: Gib seine ID
ein und wähle das Netzwerk (Mainnet, Testnet, ein lokales Testnet, den Node, den deine
Wallet verwendet, oder einen eigenen Node).

Für jeden Contract zeigt der Inspector:

- **Übersicht**: Name, Beschreibung, Creator, Guthaben, Status (läuft, gestoppt,
  beendet, eingefroren oder tot), Code-Hash, Erstellungsblock und Mindestaktivierung;
- **Data Stack**: der rohe Speicher, Slot für Slot, mit jeder Interpretation eines
  Werts;
- **Maps**: die Map-Einträge des Contracts, nach `key1`.

Eine **Label Map** (`.labels.json`) gibt den rohen Slots ihre Variablennamen und
Formate. Nach dem Deployen aus dem Studio öffnet **Inspizieren** in der
Erfolgsmeldung den neuen Contract mit Labels, die aus deinem Quellcode erzeugt
wurden.
