---
title: Projekte & Dateien
description: Projekte und ihre Dateien erstellen, organisieren, sichern und importieren.
---

## Wofür das gut ist {#what-this-is-for}

Alles, was du in SmartC Studio baust, lebt in einem **Projekt**: der Contract, seine
Tests, Szenarien, Notizen und die kompilierte Assembly. Diese Anleitung zeigt, wie du
Projekte anlegst, mit ihren Dateien arbeitest und ein Backup behältst.

## So funktioniert's {#how-it-works}

- **Ein Projekt, ein Contract.** Ein Projekt enthält genau einen `.smart.c`-Contract
  plus die Dateien, die dazugehören. Enthält ein Projekt trotzdem einen zweiten
  Contract, sagt die Workflow-Leiste, dass er ignoriert wird.
- **Alles bleibt in deinem Browser.** Projekte werden im Speicher dieses Browsers
  abgelegt, nicht auf einem Server. Nichts wird hochgeladen, solange du das Projekt
  nicht mit GitHub verknüpfst oder den Contract deployst.
- **Dein Browser ist kein Backup.** Löschst du Websitedaten, wechselst den Browser
  oder nutzt ein privates Fenster, sind deine Projekte nicht da. Lade alles, was dir
  wichtig ist, als ZIP herunter oder halte es per GitHub synchron.

:::caution
SmartC Studio ist in der Beta-Phase. Änderungen daran, wie Projekte gespeichert
werden, sind noch möglich. Exportiere deine Projekte regelmäßig.
:::

## Ein Projekt erstellen {#create-a-project}

Klicke auf der Startseite auf **Neues Projekt** (oder in der Seitenleiste auf **+**
neben **Projekte**) und wähle einen **Projekttyp**:

| Projekttyp                                    | Was du bekommst                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Mit einem Beispiel starten (Tip Jar)**      | Ein kleiner, kommentierter Contract mit Tests und einem Szenario — der, den der [Schnellstart](/de/quick-start/) verwendet |
| **Neuen Smart Contract erstellen**            | Ein Start-Contract mit der üblichen Struktur: eine Transaktionsschleife und ein `switch` auf den Methodencode |
| **Smart Contract(s) untersuchen**             | Eine Watchlist, um Contracts anzusehen, die schon auf der Chain liegen, ganz ohne Code            |
| **Von GitHub importieren** | Ein Projekt aus einem Ordner eines GitHub-Repos, verknüpft für Pull und Push — siehe [GitHub-Sync](/de/guides/github-sync/) |

Der eingegebene Name wird zum Namen des Projekts. Projektnamen sind eindeutig; ist
der Name vergeben, hängt das Studio eine Zahl an.

## Mit Dateien arbeiten {#work-with-files}

Öffne ein Projekt in der Seitenleiste, um seine Dateien zu sehen. Das Menü eines
Ordners bietet:

- **Datei hinzufügen**: ein neuer Contract (`.smart.c`), ein Szenario
  (`.scenario.json`), ein Test (`.test.ts`), eine Inspektions-Watchlist, eine Label
  Map oder eine Markdown-Notiz (`.md`).
- **Neuer Ordner**, um Dateien zu gruppieren, zum Beispiel Tests in `tests/`.
- **Datei(en) hochladen…**, **ZIP importieren…** und **Ordner importieren…**, um
  Dateien von deinem Computer hereinzuholen.
- **Herunterladen (zip)**, um den Ordner mit allen Dateien zu sichern.

Dateien lassen sich über ihr eigenes Menü umbenennen und löschen. Löschen lässt sich
nicht rückgängig machen.

Jeder Editor hat dieselben Dateiaktionen in seiner Symbolleiste:

| Aktion              | Tastenkürzel (Windows/Linux)              | Tastenkürzel (Mac)                 |
| ------------------- | ----------------------------------------- | ---------------------------------- |
| Speichern           | <kbd>Ctrl</kbd>+<kbd>S</kbd>              | <kbd>⌘</kbd><kbd>S</kbd>           |
| Datei herunterladen | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> | <kbd>⇧</kbd><kbd>⌘</kbd><kbd>S</kbd> |
| Dokument formatieren | <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>  | <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd> |

Die Symbolleiste zeigt **Alles gespeichert**, sobald es keine ungespeicherten
Änderungen mehr gibt.

Was welche Datei bedeutet, steht unter [Dateitypen](/de/reference/file-types/).

## Projekte sichern und verschieben {#back-up-and-move-projects}

- **Sichern:** Nutze **Herunterladen (zip)** auf dem Projektordner. Bewahre das ZIP
  an einem sicheren Ort auf.
- **Wiederherstellen oder in einen anderen Browser umziehen:** Klicke auf der
  Startseite auf **Importieren** (oder auf das Upload-Symbol neben **Projekte**) und
  wähle das ZIP.
- **Auf GitHub behalten:** Verknüpfe das Projekt mit einem Ordner eines
  GitHub-Repositorys und pushe deine Änderungen. Siehe
  [GitHub-Sync](/de/guides/github-sync/).

## Die Startseite {#the-home-page}

Die Startseite zeigt **Weitermachen, wo du aufgehört hast** (die zuletzt geöffneten
Dateien), deine **Projekte**, **So funktioniert's** (jeder Schritt öffnet seinen
Teil des Schnellstarts) und die **Lernen**-Links, darunter diese Doku.
