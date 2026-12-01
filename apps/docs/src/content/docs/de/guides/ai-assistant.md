---
title: KI-Assistent
description: Lass einen Coding-Agenten wie Claude Code an deinen Projekten arbeiten, während du zusiehst und die Kontrolle behältst.
---

## Wofür das gut ist {#what-this-is-for}

Lass einen Coding-Agenten wie Claude Code oder Codex deinen Contract in SmartC Studio
schreiben, testen und korrigieren, während du jede Änderung siehst und sie jederzeit
stoppen oder rückgängig machen kannst.

## So funktioniert's {#how-it-works}

Der Agent spricht MCP mit einem kleinen lokalen Relay, `@smartc-studio/mcp`, und das Relay leitet jeden Tool-Aufruf an den Studio-Tab weiter, den du verbunden hast. Du siehst, was er tut, kannst jederzeit übernehmen und jede Runde seiner Arbeit mit einem Klick rückgängig machen.

Drei Ideen tragen den Rest dieser Anleitung:

- **Runden.** Der Assistent arbeitet in Runden. Während eine Runde läuft, ist das
  Projekt für dich gesperrt; wenn sie endet, bekommst du das Projekt zurück.
- **Du behältst die Kontrolle.** Du erlaubst die Verbindung, du kannst jederzeit
  übernehmen, und du kannst das Projekt auf den Stand vor jeder Runde zurücksetzen.
- **Nie Geld.** Der Assistent hat keine Tools für Wallets, Passphrasen, Konten oder
  das Deployen. Die bleiben deine.

## Was der Assistent kann und was nicht {#what-the-assistant-can-and-cannot-do}

Der Assistent kann Projektdateien lesen und bearbeiten, kompilieren, linten, Gas analysieren und Tests ausführen. Er schreibt nur in die Dateitypen eines Projekts (`.smart.c`, `.test.ts`, `.ts`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.md`) und nur in deinem Studio-Arbeitsbereich.

Außerdem kann er:

- **Ordner und Dateien erstellen, löschen, verschieben und umbenennen**, innerhalb eines Projekts. Er kann ganze Projekte nicht erstellen (ein neues anlegen kann er schon), nicht löschen oder umbenennen, und er kann nichts zwischen Projekten verschieben. Ein Projekt behält einen Contract: Eine Umbenennung, die eine zweite `.smart.c` hinzufügen würde, wird abgelehnt.
- **Szenarien schreiben und ausführen.** Szenariodateien, die der Simulator nicht lesen kann, werden abgelehnt, wenn der Assistent sie schreibt. `run_scenario` führt ein Szenario im Hintergrund gegen den Contract des Projekts aus, mit demselben Simulator wie der Debugger, und meldet pro Block den Contract-Status, das Guthaben und die gesendeten Transaktionen, dazu die endgültigen Variablen und das Ledger. Deine Debugger-Sitzung berührt er nie.
- **Mit GitHub synchronisieren**, bei Projekten, die du verknüpft hast: den Status prüfen, pullen und pushen. Ein Pull geht nur durch, wenn er keine Konflikte hat; Konflikte löst du selbst mit **Pull** im Projektmenü. Jeder Push öffnet einen Bestätigungsdialog mit den geänderten Dateien und der Commit-Nachricht, die du bearbeiten kannst; **Ablehnen** oder das Schließen des Dialogs stoppt den Push. Das GitHub-Token bleibt in deinem Browser, und der Assistent sieht es nie. Siehe [GitHub-Sync](/de/guides/github-sync/).

All das gehört zur Runde des Assistenten: Zurücksetzen macht auch Ordneränderungen und einen Pull rückgängig, einschließlich der GitHub-Verknüpfung, sodass der nächste Push GitHub nicht zurückdreht. Einen Push kann Zurücksetzen nicht rückgängig machen; er liegt bereits auf GitHub.

Er kann nie Wallets, Passphrasen, Konten oder Netzwerke anfassen, und er kann nicht deployen. Diese Tools gibt es nicht, sie lassen sich also nicht aufrufen, egal wie ein Agent angewiesen wird. Eine Runde zurückzusetzen ist deine Sache, nicht die des Agenten.

Das Relay lauscht nur auf `127.0.0.1`. Nur die eigenen Origins des Studios dürfen sich damit verbinden; localhost-Origins nur, wenn das Relay mit `--dev` läuft.

## Einrichtung {#setup}

Der schnellste Weg: Öffne den Verbinden-Dialog im Studio (Assistenten-Symbol, oben rechts). Er zeigt diese Schritte für Claude Code, Codex und andere Agenten, mit den Befehlen bereits für deinen Port ausgefüllt und zum Kopieren bereit.

**Claude Code:** Ein Befehl installiert den [signum-smartc-Skill](https://github.com/ohager/signum-smartc-skill) zusammen mit dem Relay als Plugin:

```sh
claude plugin install signum-smartc --marketplace ohager/signum-smartc-skill
```

Starte Claude Code neu. `/plugin` hält Skill und Relay aktuell. Bei Claude Code älter als 2.1.275 führe zuerst `claude plugin marketplace add ohager/signum-smartc-skill` aus, dann `claude plugin install signum-smartc@signum`. Ein Relay, das du von Hand mit dem Standardbefehl registriert hast (`claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp`), funktioniert weiter; Claude Code überspringt die identische Kopie des Plugins. Ein von Hand registriertes Relay mit anderen Argumenten ist nicht identisch: Entferne es zuerst mit `claude mcp remove smartc-studio --scope user`, sonst sieht der Agent zwei Relays. Das Relay des Plugins nutzt den Standardport und das gehostete Studio; für alles andere nimm die manuellen Schritte unten (der Verbinden-Dialog wechselt von selbst dorthin).

**Codex, andere Agenten oder ein eigener Port oder Origin:**

1. Registriere das Relay bei deinem Agenten.

   Claude Code:

   ```sh
   claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Codex:

   ```sh
   codex mcp add smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Andere MCP-Clients:

   ```json
   { "mcpServers": { "smartc-studio": { "command": "npx", "args": ["-y", "@smartc-studio/mcp"] } } }
   ```

2. Installiere den signum-smartc-Skill. Er bringt dem Agenten die Sprache SmartC und den Test-Ablauf bei, die Ergebnisse werden dadurch deutlich besser. Ein Befehl installiert ihn in Claude Code, Codex und die anderen Agenten, die er findet:

   ```sh
   npx skills add ohager/signum-smartc-skill -g
   ```

3. Starte deinen Agenten neu, damit er beides lädt.

**Windows:** Unter nativem Windows (nicht WSL) können Agenten `npx` nicht direkt als MCP-Server starten. Verpacke es in `cmd /c`, z. B. `claude mcp add --scope user smartc-studio -- cmd /c npx -y @smartc-studio/mcp` oder `codex mcp add smartc-studio -- cmd /c npx -y @smartc-studio/mcp`, und `"command": "cmd", "args": ["/c", "npx", "-y", "@smartc-studio/mcp"]` in JSON-Konfigurationen. Startet das Relay des Plugins unter Windows nicht, deaktiviere es in `/mcp` und registriere das Relay auf diese Weise.

Erfordert Node 20 oder neuer. Aktualisiere das Relay mit `npx @smartc-studio/mcp@latest`.

## Verbinden und Erlauben {#connect-and-allow}

1. Starte deinen Agenten. Er startet das Relay von selbst.
2. Klicke im Studio oben rechts auf das Assistenten-Symbol und wähle **Assistent verbinden**. Der Standardport ist `6890`. Ein Punkt am Symbol zeigt den Verbindungsstatus: grün, wenn verbunden, pulsierend beim Verbinden, rot, wenn etwas deine Aufmerksamkeit braucht.
3. Das Studio zeigt den Namen des Agenten, der Zugriff will. Klicke auf **Erlauben**.

Studio und Relay bleiben nun verbunden, bis du auf **Trennen** klickst oder den Tab schließt.

### Port und Origins {#port-and-origins}

Nutze einen anderen Port mit `--port <n>` oder `SMARTC_STUDIO_PORT` und gib denselben Port im Verbinden-Dialog ein. Die Ports 6876 und 6877 sind reserviert. Wenn du das Studio selbst hostest, erlaube seinen Origin mit `--allow-origin <origin>` (wiederholbar):

```toml
[mcp_servers.smartc-studio]
command = "npx"
args = ["-y", "@smartc-studio/mcp", "--allow-origin", "https://studio.example.com"]
```

## Mit dem Assistenten arbeiten {#working-with-the-assistant}

### Runden und die Sperre {#rounds-and-the-lock}

Eine **Runde** beginnt mit dem ersten schreibenden Aufruf des Assistenten in einem Projekt und endet nach 60 Sekunden ohne einen Aufruf, der dieses Projekt betrifft. Das Studio speichert deine offenen Dateien und legt zu Beginn einer Runde einen Checkpoint an.

Solange eine Runde läuft, ist das Projekt gesperrt: Ein Banner meldet „Der KI-Assistent arbeitet an diesem Projekt“, und die Editoren sind schreibgeschützt. Zwei Projekte führen zwei unabhängige Runden aus, und alle anderen Projekte bleiben frei bearbeitbar.

### Übernehmen {#take-over}

**Übernehmen** im Banner beendet die Runde sofort und gibt die Editoren frei. Der nächste Schreibzugriff des Assistenten wird abgelehnt, mit dem Hinweis, die Dateien vor dem erneuten Schreiben neu zu lesen.

### Folgen-Modus {#follow-mode}

Der Schalter **Folgen** im Banner (standardmäßig an) öffnet die Dateien, die der Assistent ändert, in dem Projekt, das du dir ansiehst, scrollt zur ersten Änderung und hebt sie hervor. Bist du in einem anderen Projekt, zieht das Studio dich nicht weg; stattdessen markiert ein Punkt in der Seitenleiste die geänderte Datei.

### Rand-Markierungen {#gutter-markers}

Nach einer Runde markiert der Editor Zeilen gegenüber dem Checkpoint vom Beginn der Runde: neue Zeilen grün, geänderte Zeilen blau, entfernte Zeilen rot. Klicke auf eine Markierung, um den vorherigen Text zu sehen. Die Markierungen bleiben, bis die nächste Runde dieses Projekts endet.

### Aktivität, Zurücksetzen und Zurücksetzen rückgängig machen {#activity-restore-and-undo-restore}

Öffne **Aktivität** im Verbindungsstatus, um zu sehen, was der Assistent getan hat, nach Runden gruppiert, mit dem Ergebnis jedes Aufrufs (Kompilieren, Tests, Lint, Gas). **Änderungen anzeigen** zeigt einen Diff für eine geschriebene Datei.

**Auf Stand vor dieser Runde zurücksetzen** bringt das Projekt auf seinen Stand zu Beginn dieser Runde zurück. Später erstellte Dateien werden entfernt, gelöschte Dateien kommen zurück. Das Zurücksetzen einer älteren Runde verwirft auch die späteren Assistenten-Runden dieses Projekts, und das Studio sagt das; seit der Runde geänderte Dateien werden vor der Bestätigung aufgelistet. Das Zurücksetzen legt zuerst einen Checkpoint an, daher bietet der Toast **Zurücksetzen rückgängig machen** an, und die Runde behält eine Schaltfläche **Zurücksetzen rückgängig machen**, bis du dieses Projekt erneut zurücksetzt. Ein Rückgängigmachen legt seinen eigenen Checkpoint an, lässt sich also wiederholen. Nach einem Zurücksetzen oder Rückgängigmachen schlägt der nächste Schreibzugriff des Assistenten mit `user_took_over` fehl, sodass er zuerst die Dateien neu liest.

Der Aktivitäts-Feed liegt für die Sitzung im Speicher; nur Checkpoints bleiben erhalten.

## Editor-Diagnose ohne Agenten {#editor-diagnostics-without-an-agent}

Das Studio prüft deine `.smart.c`-Dateien im Editor auch dann, wenn kein Assistent verbunden ist:

- **Lint** markiert fehlende Absenderprüfungen, Sendungen ohne Guthabenprüfung, Schleifen ohne Grenze, ein `switch` ohne `default:`, eine fehlende oder abweichende `#pragma version`, eine fehlende `#pragma optimizationLevel`, einen fehlenden `catch`-Handler, Fehler, die über `catch` wiederkehren, und Deploy-Parameter, die vor `main` überschrieben werden.
- Die **Gas**-Analyse vergleicht die Kosten des schlimmsten Falls mit `activationAmount` und schlägt einen Wert vor, der sie deckt. Sie läuft, wenn du auf **Kompilieren** oder **Gas prüfen** klickst.

Der Assistent nutzt dieselben Prüfungen über seine Tools `lint` und `analyze_gas`.

## Fehlerbehebung {#troubleshooting}

**Port belegt / `another_session_connected`.** Ein anderes Relay (zum Beispiel von einer zweiten Agenten-Sitzung) hält den Port bereits, deshalb schlagen die Aufrufe deines Agenten mit `another_session_connected` fehl. Schließe die andere Sitzung oder gib dieser mit `--port` einen anderen Port und trage ihn im Verbinden-Dialog ein. Ein belegtes Relay versucht es alle 3 Sekunden erneut und übernimmt den Port von selbst, sobald die andere Sitzung endet.

**Veraltetes Relay oder Studio / `protocol_mismatch`.** Relay und Studio sprechen unterschiedliche Protokollversionen. Meldet das Studio, dass das Relay veraltet ist, führe `npx @smartc-studio/mcp@latest` aus und starte deinen Agenten neu. Bittet es dich, neu zu laden, lade den Studio-Tab neu.

**Abfrage der Berechtigung für das lokale Netzwerk im Browser (noch zu bestätigen).** Wenn eine Seite über `https://` eine Verbindung zu `ws://127.0.0.1` aufbaut, fragen manche Browser womöglich nach der Berechtigung, auf Geräte in deinem lokalen Netzwerk zuzugreifen. Erlaube es. Das Verhalten in Chrome, Firefox, Safari und Brave wird noch geprüft.

**Das Studio konnte das Relay nicht erreichen.** Prüfe, ob dein Agent läuft, ob der Port übereinstimmt und ob der Origin des Studios erlaubt ist (`--allow-origin` bei selbst gehostetem Studio).

**Ein anderer Tab hat übernommen.** Es ist immer nur ein Studio-Tab verbunden. Öffne im gewünschten Tab das Assistenten-Menü (oben rechts), wähle **Assistent verbinden** und bestätige **Übernehmen**.
