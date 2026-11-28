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

Ein Szenario ist eine `.scenario.json`-Datei:

```json
{
  "version": 2,
  "creator": "555",
  "accounts": [
    { "id": "1001", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "block": 1, "sender": "1001", "amount": "2_2500_0000" },
    { "block": 2, "sender": "555", "amount": "2500_0000", "messageHex": "0100000000000000" }
  ]
}
```

| Feld           | Bedeutung                                                                  |
| -------------- | -------------------------------------------------------------------------- |
| `creator`      | Das Konto, das den Contract deployt                                        |
| `accounts`     | Konten und ihre Startguthaben, in Planck (1 SIGNA = `1_0000_0000`)         |
| `transactions` | Was den Contract erreicht: `block` (ab 1), `sender`, `amount`              |
| `message`      | Optional: eine Textnachricht                                               |
| `messageHex`   | Optional: eine binäre Nachricht, etwa ein Methodencode (siehe unten)       |
| `txId`         | Optional: eine feste Transaktions-ID; zufällig, wenn weggelassen           |

Zahlen werden als Strings geschrieben, und `_` als Trenner ist erlaubt. Der Editor
prüft die Datei beim Tippen und simuliert kein Szenario, das er nicht lesen kann;
**Simulieren** in der Symbolleiste des Szenario-Editors führt es aus.

`messageHex` enthält die Nachricht als Zahlen mit je 8 Bytes, niederwertigstes Byte
zuerst: Methodencode `1` ist `0100000000000000`, Methode `2` mit dem Argument `100` ist
`0200000000000000` gefolgt von `6400000000000000`. In Tests erzeugt
`asHexMessage([2n, 100n])` denselben String.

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
