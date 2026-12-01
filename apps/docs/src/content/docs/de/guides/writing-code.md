---
title: Code schreiben
description: "Der SmartC-Editor: Kompilieren, Lint, Gas-Analyse und Hover-Doku."
---

## Wofür das gut ist {#what-this-is-for}

Deinen Contract schreiben und prüfen: Der SmartC-Editor hilft dir beim Tippen,
kompiliert den Contract in den Code, der auf der Chain läuft, und warnt dich vor
häufigen Fehlern und davor, dass dir das Gas ausgeht, bevor du überhaupt deployst.

## So funktioniert's {#how-it-works}

Du schreibst den Contract in **SmartC**, einem C-Dialekt für Signum Smart Contracts.
Die Blockchain führt SmartC nicht selbst aus; sie führt **AT-Assembly** aus (die
CIYAM-AT-Virtual-Machine). **Kompilieren** macht aus deiner `.smart.c`-Datei eine
Assembly-Datei, `.asm`, direkt daneben.

Während du tippst, prüft das Studio den Contract auf zwei Arten:

- **Compilerfehler** — der Code lässt sich nicht kompilieren. Angezeigt als rote
  Markierungen und in der Symbolleiste des Editors.
- **Lint** — der Code kompiliert, hat aber eine bekannte Schwachstelle, etwa SIGNA zu
  senden, ohne das Guthaben zu prüfen. Angezeigt als Warnungen, jeweils mit einem
  Hinweis zur Behebung.

Die **Gas-Analyse** läuft, wenn du auf **Kompilieren** oder **Gas prüfen** klickst, nicht beim Tippen: Bei Contracts mit langen Schleifen dauert sie einige Sekunden. Siehe [Den Aktivierungsbetrag bemessen](#size-the-activation-amount).

Die Workflow-Leiste oben zeigt das Ergebnis als **Schreiben ✓ kompiliert** oder als
Zahl der Fehler.

Zur Sprache selbst — Syntax, Typen, eingebaute Funktionen — siehe das
[SmartC-Repository](https://github.com/deleterium/SmartC). Im Editor zeigt der Hover
über eine eingebaute Funktion ihre Dokumentation.

## Schreiben {#write}

- **Vervollständigung** schlägt beim Tippen Schlüsselwörter, eingebaute Funktionen,
  deine eigenen Funktionen und Variablen sowie Struct-Felder vor.
- **Hover** über einen Namen zeigt, was er ist: ein SmartC-Schlüsselwort, eine
  eingebaute Funktion (mit dem `#include`, das sie braucht, falls nötig) oder wo
  deine Variable oder Funktion deklariert ist.
- **Dokument formatieren** (<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>, auf dem Mac
  <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd>) räumt die Einrückung auf.

Ein neuer Contract (**Datei hinzufügen → SmartC-Contract**) startet mit einer Vorlage
mit der Struktur, die die meisten Signum-Contracts verwenden: Methodencodes als
`#define`s, eine Schleife über die eingehenden Transaktionen mit `getNextTx()` und
ein `switch`, das auf die erste Zahl der Nachricht verzweigt.

## Kompilieren {#compile}

Klicke in der Symbolleiste des Editors auf **Kompilieren** oder drücke
<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd> (auf dem Mac <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>).
Die Schaltfläche ist deaktiviert, solange der Contract einen Compilerfehler hat.

Das erste Kompilieren erzeugt die `.asm`-Datei. Ein späteres Kompilieren
überschreibt sie, das Studio fragt deshalb vor dem Ersetzen nach. Öffne die
`.asm`-Datei, um den kompilierten Contract zu sehen: seine Code- und Datenseiten,
das Speicherlayout, Labels, Maschinencode und Code-Hash sowie die Mindestgebühr und
den Aktivierungsbetrag.

:::note
Bearbeite die `.asm`-Datei nicht von Hand, außer du meinst es ernst: Manuelle
Änderungen werden beim nächsten Kompilieren überschrieben.
:::

## Lint-Warnungen beheben {#fix-lint-warnings}

Der Linter kennt die Fehler, die Geld kosten oder Contracts blockieren. Unter
anderem markiert er:

- Zustandsänderungen oder Zahlungen, ohne zu prüfen, **wer die Transaktion
  gesendet** hat;
- `sendAmount` oder `sendBalance` ohne vorherige **Guthabenprüfung**;
- **Schleifen ohne Grenze**;
- ein `switch` ohne `default:`, das unbekannte Methoden stillschweigend akzeptiert;
- eine fehlende oder abweichende `#pragma version` und eine fehlende
  `#pragma optimizationLevel`;
- einen fehlenden **`catch`-Handler**: Nach einem schweren Fehler bliebe der Contract
  tot, mit seinem eingeschlossenen Guthaben;
- Deploy-Parameter, die der Code der obersten Ebene überschreibt, bevor `main` läuft.

Jede Warnung kommt mit einem Hinweis, oft mit dem genauen Code, den du ergänzen
sollst. Fahre mit der Maus über die Markierung, um ihn zu lesen.

## Den Aktivierungsbetrag bemessen {#size-the-activation-amount}

Jede Transaktion an einen Contract muss mindestens seinen
`#program activationAmount` enthalten; der bezahlt die Ausführung des Codes. Kostet
der schlimmste Fall mehr, stoppt der Lauf auf halbem Weg. Die Gas-Analyse ermittelt
den teuersten Pfad durch jeden Handler und warnt, wenn der Aktivierungsbetrag ihn
nicht deckt:

> Der schlimmste Fall kostet 0,32 SIGNA (Handler `withdraw`), aber activationAmount beträgt 0,25 SIGNA.

Der Hinweis schlägt einen Wert vor (der schlimmste Fall, aufgerundet auf 0,01 SIGNA).
Schleifen werden mit einer festen Zahl von Durchläufen angenommen; eine Schleife, die
länger läuft, kostet mehr. Das Kostenmodell dahinter steht in
[Signum- & AT-Konzepte](/de/start-here/concepts/).

Klicke in der Symbolleiste des Editors auf **Gas prüfen** oder auf **Kompilieren**, um sie zu starten. Das Ergebnis erscheint in der Symbolleiste und, wenn der Betrag zu niedrig ist, als Warnung in der Zeile `#program activationAmount`. Eine Änderung am Contract verwirft es; prüfe erneut, wenn du fertig bist.

## Notizen in Markdown {#notes-in-markdown}

Füge eine Markdown-Datei hinzu (**Datei hinzufügen → Markdown (.md)**) für Notizen,
eine README oder Anleitungen für andere. Der Markdown-Editor hebt die Syntax hervor;
eine Vorschau gibt es nicht.
