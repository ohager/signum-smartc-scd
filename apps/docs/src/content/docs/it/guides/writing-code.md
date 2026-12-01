---
title: Scrivere il codice
description: "L'editor SmartC: compilazione, lint, analisi del gas e documentazione al passaggio del mouse."
---

## A cosa serve {#what-this-is-for}

Scrivere e controllare il tuo contratto: l'editor SmartC ti aiuta mentre scrivi,
compila il contratto nel codice che gira sulla blockchain e ti avvisa degli errori
più comuni e del rischio di restare senza gas, ben prima di distribuire.

## Come funziona {#how-it-works}

Scrivi il contratto in **SmartC**, un dialetto del C per gli smart contract Signum. La
blockchain non esegue SmartC in sé; esegue **assembly AT** (la macchina virtuale
CIYAM AT). **Compila** trasforma il tuo file `.smart.c` in un file assembly, `.asm`,
accanto ad esso.

Mentre scrivi, Studio controlla il contratto in due modi:

- **Errori del compilatore** — il codice non compila. Mostrati come indicatori rossi e
  nella barra degli strumenti dell'editor.
- **Lint** — il codice compila ma ha un punto debole noto, come inviare SIGNA senza
  controllare il saldo. Mostrato come avvisi, ciascuno con un suggerimento su come
  correggerlo.

L'**analisi del gas** viene eseguita quando fai clic su **Compila** o **Verifica gas**, non mentre scrivi: sui contratti con cicli lunghi richiede qualche secondo. Vedi [Dimensionare l'importo di attivazione](#size-the-activation-amount).

La barra del flusso di lavoro in alto mostra il risultato come **Scrivi ✓ compila** o
come numero di errori.

Per il linguaggio in sé — sintassi, tipi, funzioni integrate — vedi il
[repository di SmartC](https://github.com/deleterium/SmartC). Nell'editor, passando
il mouse su una funzione integrata ne compare la documentazione.

## Scrivere {#write}

- Il **completamento** suggerisce parole chiave, funzioni integrate, le tue funzioni e
  variabili e i campi delle struct mentre scrivi.
- Con il **passaggio del mouse** su un nome vedi che cos'è: una parola chiave SmartC,
  una funzione integrata (con l'`#include` di cui ha bisogno, se serve), oppure dove è
  dichiarata la tua variabile o funzione.
- **Formatta documento** (<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>, su Mac
  <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd>) sistema l'indentazione.

Un nuovo contratto (**Aggiungi file → Contratto SmartC**) parte da un modello con la
struttura usata dalla maggior parte dei contratti Signum: i codici metodo come
`#define`, un ciclo sulle transazioni in arrivo con `getNextTx()` e uno `switch` che
smista in base al primo numero del messaggio.

## Compilare {#compile}

Fai clic su **Compila** nella barra degli strumenti dell'editor, oppure premi
<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd> (su Mac <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>).
Il pulsante è disattivato finché il contratto ha un errore del compilatore.

La prima compilazione crea il file `.asm`. Una compilazione successiva lo
sovrascrive, quindi Studio chiede conferma prima di sostituirlo. Apri il file `.asm`
per vedere il contratto compilato: le sue pagine di codice e dati, la disposizione
della memoria, le etichette, il codice macchina e l'hash del codice, più la
commissione minima e l'importo di attivazione.

:::note
Non modificare a mano il file `.asm` a meno che tu non lo voglia davvero: le modifiche
manuali vengono sovrascritte dalla compilazione successiva.
:::

## Correggere gli avvisi del lint {#fix-lint-warnings}

Il linter conosce gli errori che costano denaro o bloccano i contratti. Tra l'altro
segnala:

- modifiche di stato o pagamenti senza aver controllato **chi ha inviato** la
  transazione;
- `sendAmount` o `sendBalance` senza un previo **controllo del saldo**;
- **cicli senza limite**;
- uno `switch` senza `default:`, che accetta in silenzio metodi sconosciuti;
- un `#pragma version` mancante o diverso, e un `#pragma optimizationLevel` mancante;
- un **handler `catch`** mancante: dopo un errore fatale il contratto resterebbe
  morto, con il suo saldo bloccato al suo interno;
- parametri di distribuzione che il codice di primo livello sovrascrive prima che
  `main` venga eseguita.

Ogni avviso arriva con un suggerimento, spesso con il codice esatto da aggiungere.
Passa il mouse sull'indicatore per leggerlo.

## Dimensionare l'importo di attivazione {#size-the-activation-amount}

Ogni transazione verso un contratto deve portare almeno il suo
`#program activationAmount`; quello paga l'esecuzione del codice. Se il caso peggiore
costa di più, l'esecuzione si ferma a metà. L'analisi del gas calcola il percorso più
costoso in ogni handler e avvisa quando l'importo di attivazione non lo copre:

> Il caso peggiore costa 0.32 SIGNA (handler `withdraw`), ma activationAmount è 0.25 SIGNA.

Il suggerimento propone un valore (il caso peggiore arrotondato per eccesso a 0,01
SIGNA). Si assume che i cicli girino un numero fisso di volte; un ciclo che gira più a
lungo costa di più. Per il modello di costo alla base, vedi
[Concetti di Signum e AT](/it/start-here/concepts/).

Fai clic su **Verifica gas** nella barra degli strumenti dell'editor, o su **Compila**, per avviarla. Il risultato compare nella barra degli strumenti e, se l'importo è troppo basso, come avviso sulla riga `#program activationAmount`. Modificare il contratto lo cancella; verifica di nuovo quando hai finito.

## Note in Markdown {#notes-in-markdown}

Aggiungi un file Markdown (**Aggiungi file → Markdown (.md)**) per note, un README o
istruzioni per altri. L'editor Markdown evidenzia la sintassi; non c'è anteprima.
