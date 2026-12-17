---
title: GitHub-Sync
description: Halte ein Projekt mit einem Ordner eines GitHub-Repositorys synchron — importieren, pullen, Konflikte lösen, committen und pushen.
---

## Wofür das gut ist {#what-this-is-for}

Einen Contract in einem GitHub-Repository halten: teilen, sichern, mit anderen daran
arbeiten oder neben dem übrigen Code ablegen, alles aus dem Studio heraus.

## So funktioniert's {#how-it-works}

SmartC Studio kann ein Projekt mit einem Ordner eines GitHub-Repos synchron halten. Du importierst einen Contract von GitHub, pullst die Änderungen anderer, löst Konflikte und committest und pushst deine eigenen, alles über das Projektmenü. Nichts läuft außerhalb deines Browsers: Das Studio spricht direkt mit `api.github.com`.

Ein Studio-Projekt ist mit **einem Ordner** auf **einem Branch** verknüpft. **Pull**
holt, was sich auf GitHub geändert hat, **Commit & Push** sendet deine Änderungen
dorthin. Im Studio gibt es keine Branches oder Pull Requests.

## Ein Projekt, ein Contract {#one-project-one-contract}

Ein Studio-Projekt ist ein Contract. In einem Repo liegt jeder Contract in einem eigenen Ordner, und dieser Ordner trägt eine kleine Markierungsdatei, `.smartc-studio`. Die Markierung macht einen Ordner zum Studio-Projekt.

```json
{ "format": 1 }
```

- `format` ist die Version der Markierung. Hat ein Repo ein neueres Format, als dein Studio versteht, sagt das Studio „Dieses Repo braucht ein neueres Studio.“ und rührt es nicht an. Unbekannte Schlüssel in der Markierung bleiben erhalten, wenn das Studio sie neu schreibt.
- Ein Repo kann mehrere Markierungen enthalten, also mehrere Projekte (zum Beispiel `contracts/token` und `contracts/vault`). Beim Import wählst du eines aus.
- Markierungen dürfen nicht verschachtelt sein: Ein Markierungsordner unterhalb eines anderen Markierungsordners wird abgelehnt.
- Enthält ein Markierungsordner mehr als eine `.smart.c`, wird nur die erste (nach Pfad) importiert. Die anderen werden übersprungen und gemeldet, und Pull und Push berühren sie auf GitHub nie.

## Was verfolgt wird {#what-is-tracked}

Unterhalb des Markierungsordners synchronisiert das Studio diese Dateien, nur als UTF-8-Text:

`.smart.c`, `.asm`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.ts`, `.md`

Erzeugte `.asm`-Dateien werden wie jede andere Datei verfolgt. Alles andere wird nie heruntergeladen oder geändert: eine README außerhalb des Ordners, `package.json`, `.github/`, Bilder, Binärdateien und jede Datei, die kein gültiges UTF-8 ist. Leere Ordner werden nicht gepusht.

## Das GitHub-Token {#the-github-token}

Das Studio braucht ein feingranulares Personal Access Token:

1. Erstelle in GitHub ein feingranulares Token und gib ihm Zugriff auf die Repos, die du synchronisieren willst. Für ein Repo einer Organisation wähle die Organisation als **Resource owner**; die Organisation muss das Token eventuell freigeben.
2. Setze die Repository-Berechtigung **Contents: read and write**.
3. Füge es in das Studio ein, wenn du danach gefragt wirst.

Das Token wird im `localStorage` dieses Browsers gespeichert und nur an `api.github.com` gesendet. Um es zu ändern oder zu vergessen, öffne „GitHub-Token…“ im Projektmenü eines verknüpften Projekts oder im Import-Dialog, oder wähle „Token ändern“, wenn ein Fehler meldet, dass GitHub das Token abgelehnt oder ihm den Zugriff verweigert hat. Der KI-Assistent kann das Token nicht sehen.

## Import {#import}

Wähle in der Projektliste „Von GitHub importieren“, gib `owner/repo` (oder eine github.com-URL) und einen Branch ein und schlage das Repo nach. Das Studio listet die Projekte (Markierungsordner) auf, die es findet, mit der Zahl der verfolgten und übersprungenen Dateien. Wähle eines aus und importiere es als neues Projekt.

Derselbe Import ist auch ein Projekttyp in **Neues Projekt**: Wähle dort **Von GitHub importieren**. Das Namensfeld legt den Namen des Projekts fest; es beginnt mit dem Namen des Ordners (bei der Wurzel mit dem Namen des Repos), und du kannst ihn ändern.

## Einen Ordner initialisieren {#initialize-a-folder}

Hat das Repo noch keine Markierung, ist es leer oder hat es einen vorhandenen Ordner, der noch eine Markierung aufnehmen kann, wähle einen Ordner zum Initialisieren (das Stammverzeichnis des Repos geht auch). Das Studio bittet dich um Bestätigung und erstellt dann auf GitHub einen Commit, „Initialize SmartC Studio project“, der nur die Markierung enthält. Hat der Ordner bereits eine ungültige Markierung, überschreibt der Commit sie, nach deiner Bestätigung. Eine gültige Markierung bleibt unberührt. Dein Token muss in das Repo pushen dürfen.

## Ein vorhandenes Projekt verknüpfen {#link-an-existing-project}

Für ein Projekt, das du im Studio begonnen hast, wähle „Mit GitHub verknüpfen…“ im Projektmenü und such ein Repo, einen Branch und einen Ordner aus: einen vorhandenen Projektordner oder einen neuen, der initialisiert wird. Beim Verknüpfen eines Ordners ohne Markierung wird dieser zuerst initialisiert, dein erster Push ist also ein zweiter Commit. Das Verknüpfen kann auch Dateien hereinholen, und es zeigt, was es geschrieben und übersprungen hat.

Wird ein Konfliktdialog beim Verknüpfen abgebrochen, bleibt das Projekt verknüpft, braucht aber einen Pull, um fertig zu werden.

### Ein weiterer Contract im selben Repo {#another-contract-in-the-same-repo}

Um einem Repo, das schon einen Contract enthält, sagen wir `contracts/a`, einen zweiten hinzuzufügen, verknüpfe das neue Projekt und wähle „Neuen Ordner initialisieren“. Du kannst einen Ordner eintippen, den es noch nicht gibt: Das Studio schlägt einen Nachbarn des ersten Projektordners vor, benannt nach deinem Projekt (Projekt „B“ ergibt `contracts/b`), und du kannst ihn ändern oder stattdessen einen vorhandenen Ordner ohne Markierung wählen. Der Ordner muss ein relativer Pfad sein, darf nicht über oder unter einem anderen Markierungsordner liegen und weder eine Datei auf GitHub sein noch unter einer liegen. Das Studio committet nur `contracts/b/.smartc-studio` (GitHub legt den Ordner damit an), und dein erster Push fügt dort die Dateien von B hinzu; `contracts/a` bleibt unberührt. Der Import hält sich an vorhandene Ordner und bietet „Initialisieren“ an, sobald mindestens ein vorhandener Ordner eine Markierung aufnehmen kann.

Ein Statusabzeichen zeigt, wo du stehst: synchron, lokale Änderungen, Remote voraus oder beides. Das Studio prüft GitHub, wenn du das Projekt öffnest und wenn das Fenster den Fokus bekommt, höchstens alle 30 Sekunden.

Um zu sehen, wo ein Projekt verknüpft ist, fahre mit der Maus über das Abzeichen, öffne das Projektmenü oder sieh auf seine Karte auf der Startseite: Alle zeigen `owner/repo · branch · folder` (`/` ist das Stammverzeichnis des Repos). **Auf GitHub öffnen** im Projektmenü öffnet diesen Ordner auf github.com.

## Pull {#pull}

„Pull“ holt, was sich auf GitHub geändert hat.

- Eine Datei, die nur auf einer Seite geändert wurde, wird stillschweigend übernommen.
- Eine Datei, die auf beiden Seiten geändert wurde, ist ein Konflikt. Wähle für jeden **Meine** oder **Deren**, mit einem Diff der beiden Versionen, und wende dann an.
- Direkt nach einem Pull stellt „Pull rückgängig machen“ deine Dateien und den vorherigen Verknüpfungszustand wieder her. Das wird abgelehnt, wenn du seither Dateien bearbeitet hast.

## Push {#push}

„Commit & Push…“ listet deine Änderungen auf und fragt nach einer Commit-Nachricht. Der Commit geht direkt auf den verknüpften Branch; im Studio gibt es keine Branches oder Pull Requests.

- Hat sich der Branch auf GitHub seit deinem letzten Pull bewegt, stoppt der Push mit „Der Branch hat sich auf GitHub weiterbewegt — zuerst Pull ausführen.“ Führe den Pull aus, löse eventuelle Konflikte und pushe erneut.
- Liegt eine lokale Datei an einem Pfad, an dem GitHub eine Datei hat, die das Studio überspringt, lehnt der Push ab und bittet dich, deine Datei umzubenennen.

## Der Assistent {#the-assistant}

Der KI-Assistent kann den Sync-Status prüfen, pullen und pushen, sieht aber nie das Token. Ist kein Token gespeichert, bittet er dich, hier eines hinzuzufügen. Lehnt GitHub das Token ab oder verweigert ihm den Zugriff, etwa weil es das Repo lesen, aber nicht schreiben darf, zeigt das Studio dieselbe Meldung mit „Token ändern“, und der Assistent bittet dich, das Token zu ändern.

- **Pull:** Der Assistent pullt nur, wenn es keine Konflikte gibt. Bei Konflikten ändert sich nichts; er listet die Dateien auf und bittet dich, sie selbst zu pullen und zu lösen.
- **Push:** Jeder Push des Assistenten öffnet einen Dialog mit dem Ziel, den geänderten Dateien und der Commit-Nachricht. Du kannst die Nachricht bearbeiten; **Ablehnen** oder das Schließen des Dialogs stoppt den Push, ebenso ein Dialog, der offen bleibt, bis der Aufruf des Assistenten abläuft.
- **Rückgängig:** Ein Pull des Assistenten gehört zu seiner Runde, **Zurücksetzen** stellt also die Dateien und die Verknüpfung wieder her. Ein Push liegt auf GitHub und bleibt dort.

Solange eine Runde des Assistenten in einem Projekt läuft, sind dein eigener Pull und Push dafür deaktiviert.

## Limits {#limits}

- Nur GitHub. Andere Hosts kommen vielleicht später.
- Keine Branches oder Pull Requests im Studio; du arbeitest auf dem verknüpften Branch.
- Leere Ordner werden nicht gepusht.
- Sehr große Repos, deren Baum GitHub abschneidet, schlagen mit einer Meldung fehl.
- Ein Projekt ist ein Contract (siehe oben).
