---
title: Dateitypen
description: Jeder Dateityp, den ein Studio-Projekt enthalten kann.
---

| Datei               | Endung           | Was es ist                                                                                     | Öffnet sich in               |
| ------------------- | ---------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| SmartC-Contract     | `.smart.c`       | Der Quellcode des Contracts. Einer pro Projekt.                                                | SmartC-Editor                |
| Assembly            | `.asm`           | Der kompilierte Contract, geschrieben von **Kompilieren**. Zeigt Seiten, Speicher, Labels, Maschinencode; von hier aus deployen. | Assembly-Editor              |
| Test                | `.test.ts`       | Unit-Tests für den Contract.                                                                   | Test-Editor ([Testen](/de/guides/testing/)) |
| Test-Helfer         | `.ts`            | TypeScript, das Tests gemeinsam nutzen, etwa Konto-IDs oder Szenario-Builder, von `.test.ts`-Dateien importiert. | Test-Editor                  |
| Szenario            | `.scenario.json` | Transaktionen für den Simulator.                                                               | Szenario-Editor ([Simulieren](/de/guides/simulating/#write-a-scenario)) |
| Label Map           | `.labels.json`   | Namen und Formate für die Speicher-Slots und Map-Keys des Contracts; markiert Deploy-Parameter. | Label-Map-Editor             |
| Inspektions-Watchlist | `.inspect.json` | Deployte Contracts, die im Inspector angesehen werden.                                         | Inspector                    |
| Markdown            | `.md`            | Notizen, eine README, Anleitungen.                                                             | Markdown-Editor              |

Alle diese sind reiner Text, und der [GitHub-Sync](/de/guides/github-sync/#what-is-tracked)
hält alle synchron. Andere Dateien ignoriert das Studio.
