---
title: Progetti e file
description: Crea, organizza, salva in backup e importa progetti e i loro file.
---

## A cosa serve {#what-this-is-for}

Tutto ciò che crei in SmartC Studio vive in un **progetto**: il contratto, i suoi
test, gli scenari, le note e l'assembly compilato. Questa guida mostra come creare
progetti, lavorare con i loro file e tenerne un backup.

## Come funziona {#how-it-works}

- **Un progetto, un contratto.** Un progetto contiene esattamente un contratto
  `.smart.c`, più i file che gli appartengono. Se un progetto arriva a contenere un
  secondo contratto, la barra del flusso di lavoro avvisa che viene ignorato.
- **Tutto resta nel tuo browser.** I progetti sono salvati nella memoria di questo
  browser, non su un server. Non viene caricato nulla, a meno che tu non colleghi il
  progetto a GitHub o distribuisca il contratto.
- **Il browser non è un backup.** Cancellare i dati del sito, cambiare browser o usare
  una finestra privata significa che i tuoi progetti non ci sono. Scarica uno ZIP di
  tutto ciò a cui tieni, oppure mantienilo sincronizzato con GitHub.

:::caution
SmartC Studio è in beta. Possono ancora esserci cambiamenti nel modo in cui i
progetti vengono salvati. Esporta i tuoi progetti con regolarità.
:::

## Creare un progetto {#create-a-project}

Fai clic su **Nuovo progetto** nella home page (oppure su **+** accanto a **Progetti**
nella barra laterale) e scegli un **Tipo di progetto**:

| Tipo di progetto                          | Cosa ottieni                                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Inizia con un esempio (Tip Jar)**       | Un piccolo contratto commentato, con test e uno scenario: quello usato dalla [guida rapida](/it/quick-start/) |
| **Crea un nuovo smart contract**          | Un contratto di partenza con la struttura abituale: un ciclo sulle transazioni e uno `switch` sul codice metodo |
| **Ispeziona smart contract**              | Una watchlist per osservare contratti già presenti sulla blockchain, senza alcun codice          |
| **Importa da GitHub** | Un progetto da una cartella di un repo GitHub, collegato per pull e push — vedi [Sincronizzazione GitHub](/it/guides/github-sync/) |

Il nome che inserisci diventa il nome del progetto. I nomi dei progetti sono univoci;
se il nome è già in uso, Studio aggiunge un numero.

## Lavorare con i file {#work-with-files}

Apri un progetto nella barra laterale per vederne i file. Il menu di una cartella offre:

- **Aggiungi file**: un nuovo contratto (`.smart.c`), scenario (`.scenario.json`),
  test (`.test.ts`), watchlist di ispezione, Label Map o nota Markdown (`.md`).
- **Nuova cartella**, per raggruppare i file, per esempio i test in `tests/`.
- **Carica file…**, **Importa ZIP…** e **Importa cartella…** per portare dentro file
  dal tuo computer.
- **Scarica (zip)**, per salvare la cartella con tutti i suoi file.

I file si possono rinominare ed eliminare dal proprio menu. L'eliminazione non può
essere annullata.

Ogni editor ha le stesse azioni sui file nella propria barra degli strumenti:

| Azione              | Scorciatoia (Windows/Linux)                   | Scorciatoia (Mac)                    |
| ------------------- | --------------------------------------------- | ------------------------------------ |
| Salva               | <kbd>Ctrl</kbd>+<kbd>S</kbd>                  | <kbd>⌘</kbd><kbd>S</kbd>             |
| Scarica il file     | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> | <kbd>⇧</kbd><kbd>⌘</kbd><kbd>S</kbd> |
| Formatta documento  | <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>  | <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd> |

La barra degli strumenti mostra **Tutto salvato** quando non ci sono modifiche non
salvate.

Vedi [Tipi di file](/it/reference/file-types/) per sapere a cosa serve ciascun file.

## Backup e spostamento dei progetti {#back-up-and-move-projects}

- **Backup:** usa **Scarica (zip)** sulla cartella del progetto. Conserva lo ZIP in un
  posto sicuro.
- **Ripristino o spostamento su un altro browser:** fai clic su **Importa** nella home
  page (oppure sull'icona di caricamento accanto a **Progetti**) e scegli lo ZIP.
- **Tenerlo su GitHub:** collega il progetto a una cartella di un repository GitHub e
  invia le tue modifiche con push. Vedi [Sincronizzazione con GitHub](/it/guides/github-sync/).

## La home page {#the-home-page}

La home page mostra **Riprendi da dove avevi lasciato** (i file che hai aperto per
ultimi), i tuoi **Progetti**, **Come funziona** (ogni passaggio apre la sua parte
della guida rapida) e i link **Impara**, compresa questa documentazione.
