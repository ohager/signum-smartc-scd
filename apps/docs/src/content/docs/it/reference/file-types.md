---
title: Tipi di file
description: Ogni tipo di file che un progetto di Studio può contenere.
---

| File                  | Estensione       | Che cos'è                                                                                       | Si apre in                   |
| --------------------- | ---------------- | ----------------------------------------------------------------------------------------------- | ---------------------------- |
| Contratto SmartC      | `.smart.c`       | Il codice sorgente del contratto. Uno per progetto.                                             | Editor SmartC                |
| Assembly              | `.asm`           | Il contratto compilato, scritto da **Compila**. Mostra pagine, memoria, etichette, codice macchina; da qui si distribuisce. | Editor assembly              |
| Test                  | `.test.ts`       | Unit test per il contratto.                                                                     | Editor di test ([Test](/it/guides/testing/)) |
| Supporto per i test   | `.ts`            | TypeScript condiviso dai test, come ID account o costruttori di scenari, importato dai file `.test.ts`. | Editor di test               |
| Scenario              | `.scenario.json` | Transazioni per il simulatore.                                                                  | Editor di scenari ([Simulazione](/it/guides/simulating/#write-a-scenario)) |
| Label Map             | `.labels.json`   | Nomi e formati degli slot di memoria e delle chiavi di map del contratto; segna i parametri di distribuzione. | Editor di Label Map          |
| Watchlist di ispezione | `.inspect.json` | Contratti distribuiti da osservare nell'inspector.                                              | Inspector                    |
| Markdown              | `.md`            | Note, un README, istruzioni.                                                                    | Editor Markdown              |

Tutti questi sono testo semplice e la [sincronizzazione con GitHub](/it/guides/github-sync/#what-is-tracked)
li mantiene tutti sincronizzati. Gli altri file vengono ignorati da Studio.
