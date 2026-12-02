---
title: Testen
description: Unit-Tests für deinen Contract im Studio schreiben und ausführen.
---

## Wofür das gut ist {#what-this-is-for}

Beweisen, dass dein Contract tut, was er soll, bevor er das SIGNA von irgendjemandem
hält. Tests laufen in Sekundenbruchteilen im Browser, ohne Blockchain, und du kannst
sie nach jeder Änderung erneut ausführen.

## So funktioniert's {#how-it-works}

Eine Testdatei (`.test.ts`) liegt neben dem Contract. Jeder Test:

1. richtet ein **Szenario** ein: eine Liste von Transaktionen, jede mit einer
   Blockhöhe, einem Absender und einem Betrag (und optional einer Nachricht);
2. **lädt** den Contract in eine simulierte Chain und **führt** das Szenario **aus**;
3. **prüft** das Ergebnis: Contract-Variablen, Map-Einträge, die Transaktionen, die
   der Contract gesendet hat.

Tests werden in TypeScript geschrieben, im vertrauten `describe` / `it` / `expect`-Stil
von [Vitest](https://vitest.dev), und nutzen das Paket
[`signum-smartc-testbed`](https://github.com/ohager/signum-smartc-testbed), um den
Contract anzusteuern. Das Studio führt sie selbst aus; es muss nichts installiert
werden.

## Einen Test schreiben {#write-a-test}

**Datei hinzufügen → Test (.test.ts)** erzeugt eine Startdatei. Enthält der Ordner
einen Contract, importiert die Startdatei ihn bereits:

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { SimulatorTestbed, type TransactionObj } from "signum-smartc-testbed";
import ContractCode from "./my-contract.smart.c?raw";

// Transactions sent to the contract. Block 1 activates it.
const Scenario: TransactionObj[] = [
  { blockheight: 1, amount: 2_0000_0000n, sender: 10n, recipient: 1n },
];

describe("my-contract", () => {
  let testbed: SimulatorTestbed;

  beforeEach(() => {
    testbed = new SimulatorTestbed(Scenario).loadContract(ContractCode).runScenario();
  });

  it("activates", () => {
    expect(testbed.getTransactions().length).toBeGreaterThan(0);
  });
});
```

Gut zu wissen:

- **Importiere den Contract als Text** mit dem Suffix `?raw`: `./tip-jar.smart.c?raw`.
  Du kannst auch eigene `.ts`-Hilfsdateien aus demselben Projekt importieren.
- **Beträge stehen in Planck** und werden als `bigint` geschrieben: `1_0000_0000n` ist
  1 SIGNA. Eine Transaktion muss mindestens den Aktivierungsbetrag des Contracts
  enthalten, sonst läuft der Contract nicht.
- **Wer ist wer:** Der erste Contract, den du lädst, bekommt die Konto-ID `1n`, und
  sein Creator ist `555n`, sofern du keinen anderen angibst:
  `loadContract(code, { creator: 777n })`.
- **Nachrichten:** Übergib einen Methodencode und seine Argumente mit
  `messageHex: asHexMessage([1n, 100n])` (importiere `asHexMessage` aus
  `signum-smartc-testbed`) oder Text mit `messageText`.

### Das Ergebnis prüfen {#checking-the-result}

| Aufruf                                       | Liefert                                            |
| -------------------------------------------- | -------------------------------------------------- |
| `getContractMemoryValue("totalTips")`        | Eine Contract-Variable (Struct-Felder als `currentTx_amount`) |
| `getContractMapValue(key1, key2)`            | Einen Map-Eintrag, `0n` falls nicht gesetzt        |
| `getContractMapValues(key1)`                 | Alle Einträge unter `key1`                         |
| `getTransactions()`                          | Jede Transaktion auf der simulierten Chain         |
| `getTransactionsSentByContract(blockheight)` | Was der Contract in einem Block gesendet hat       |
| `getAccount(id)`                             | Ein Konto und sein Guthaben                        |
| `sendTransactionAndGetResponse([tx])`        | Sendet weitere Transaktionen, liefert die Antwort des Contracts |

Als Assertions stehen `toBe`, `toEqual`, `toStrictEqual`, `toBeDefined`,
`toBeUndefined`, `toBeNull`, `toBeTruthy`, `toBeFalsy`, `toBeGreaterThan`,
`toBeLessThan`, `toContain`, `toHaveLength`, `toMatchObject` und `toThrow` zur
Verfügung, jeweils mit `.not`. Neben `describe` und `it` (oder `test`) gibt es
`.skip`, `.only`, `it.todo` und die Hooks `beforeAll` / `afterAll` / `beforeEach` /
`afterEach`.

### Was du testen solltest {#what-to-test}

Für jede Methode deines Contracts solltest du mindestens Folgendes anstreben:

1. den **Glücksfall**: korrekte Eingabe ergibt den erwarteten Zustand;
2. die **Berechtigungsprüfung**: Wer nicht aufrufen darf, ändert nichts;
3. **ungültige Eingaben**: null, negative oder außerhalb des Bereichs liegende Werte;
4. **Grenzfälle**: Limits, Off-by-one, ein leeres Guthaben.

Die Tests des [Tip Jar](/de/quick-start/#test) sind ein kleines Beispiel für 1 und 2.

### Eine Szenario-Datei verwenden {#use-a-scenario-file}

Ein Test kann ein Simulator-Szenario direkt ausführen: Importiere die `.scenario.json`-Datei und gib ihre Transaktionen an das Testbed. Siehe [Dieselbe Datei in einem Test verwenden](/de/guides/simulating/#use-the-same-file-in-a-test).

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

## Tests ausführen {#run-tests}

- **Ausführen** in der Symbolleiste führt die ganze Datei aus.
- Die Ausführen-Symbole am Rand führen einen einzelnen Test oder alle Tests eines
  `describe` aus.
- Das Panel **Ergebnisse** listet jeden Test als bestanden, fehlgeschlagen,
  übersprungen oder mit Zeitüberschreitung auf. Eine fehlgeschlagene Assertion zeigt,
  was erwartet wurde und was herauskam; klicke darauf, um zur Zeile zu springen.
- Die Workflow-Leiste zeigt das Ergebnis für das Projekt: **✓ 3 grün**, **1
  fehlgeschlagen** oder **keine Tests**.

### Alle Tests ausführen {#run-all-tests}

Klicke in der Workflow-Leiste auf **Testen**, um die Seite **Tests** des Projekts zu
öffnen. Sie führt alle Testdateien des Projekts in einem Durchgang aus und listet jede
Datei mit ihren bestandenen und fehlgeschlagenen Tests auf; ein fehlgeschlagener Test
zeigt seine Meldung. Klicke auf einen fehlgeschlagenen Test, um seine Datei an genau
diesem Test zu öffnen, mit den Ergebnissen bereits im Editor. **Alle ausführen** startet
die Suite erneut, **Stopp** beendet einen Lauf vorzeitig. Die Zelle **Testen** in der
Leiste zeigt danach die Bilanz für das ganze Projekt.

### Die Werte sehen {#see-the-values}

Nach einem Lauf zeigt das Studio Werte am Ende der Zeilen des Tests: was eine
Variable hielt, was ein Aufruf zurückgab. Klicke auf einen Wert, um ihn im Panel
**Wert** zu untersuchen. Lief eine Zeile mehrmals (in einer Schleife oder einem
gemeinsamen Helfer), zeigt das Panel den letzten Lauf.

### Durchgehen, was ein Test getan hat {#step-through-what-a-test-did}

Wähle einen Test und klicke auf **Simulieren**: Der Simulator spielt die
Transaktionen ab, die dieser Test gesendet hat, sodass du den Contract Zeile für
Zeile durchgehen kannst. Assertions werden beim Durchgehen nicht neu ausgewertet.
Siehe [Simulieren & Debuggen](/de/guides/simulating/).

### Den Testcode selbst debuggen {#debug-the-test-code-itself}

Um Haltepunkte im **Test**-Code mit den DevTools deines Browsers zu setzen, hake
**Debug-Lauf (DevTools)** an und drücke **Ausführen**. Öffne die DevTools zuerst; sie
können sich nicht an einen Lauf hängen, der schon gestartet ist. Deine Testdatei
erscheint im Sources-Panel unter ihrem Projektpfad. In diesem Modus laufen Tests in
der Seite selbst, ein Contract, der endlos läuft, friert also den Tab ein.
