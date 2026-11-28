---
title: Che cos'è uno smart contract?
description: Account, transazioni, SIGNA e smart contract, spiegati da zero.
---

Questa pagina spiega le poche idee che ti servono prima di creare un contratto. Non
servono conoscenze di programmazione né di blockchain.

## Un registro condiviso che non appartiene a nessuno {#a-shared-record-that-nobody-owns}

**Signum** è una blockchain: un registro di chi possiede cosa e di chi ha inviato cosa
a chi, mantenuto da molti computer sparsi per il mondo, tutti insieme. Nessuna azienda
lo gestisce e nessuno può modificare di nascosto ciò che vi è stato scritto.

Il registro cresce a **blocchi**. Circa ogni quattro minuti viene aggiunto un nuovo
blocco, che contiene tutto ciò che è successo dopo il precedente.

## Account e SIGNA {#accounts-and-signa}

Per partecipare ti serve un **account**. Un account ha un ID (un indirizzo come
`S-…`) e un saldo in **SIGNA**, la valuta di Signum. Controlli il tuo account con una
**passphrase**, un insieme di parole segrete. Chiunque conosca la passphrase controlla
l'account, quindi non va mai inserita in un sito web o in una chat.

Un **wallet** custodisce la tua passphrase e firma per tuo conto. SmartC Studio
funziona con **XT Wallet**, un'estensione per il browser.

## Transazioni {#transactions}

Quando invii SIGNA a qualcuno, crei una **transazione**: da te, a lui, per questo
importo. Una transazione può portare anche un **messaggio**, un breve testo o dato.
Ogni transazione costa una piccola **commissione**, che va alla rete.

## Smart contract {#smart-contracts}

Uno **smart contract** è un programma che vive sulla blockchain, in un account tutto
suo. Ha un saldo, come qualsiasi account, ma nessuno ne possiede la passphrase. Solo il
suo codice decide che cosa fa.

Un contratto si risveglia quando arriva una transazione. Legge chi l'ha inviata,
quanto e che cosa dice il messaggio, fa ciò che il suo codice prescrive (ricordare
qualcosa, inviare SIGNA da qualche parte) e torna a dormire. Eseguire il codice costa
un po' di SIGNA, che ogni transazione paga con il proprio **importo di attivazione**.

Poiché il codice è sulla blockchain, chiunque può verificare che cosa farà un
contratto e nessuno può modificarlo in seguito, nemmeno chi lo ha scritto. È ciò che
rende i contratti affidabili, ed è per questo che testare prima di pubblicare conta
così tanto.

## Testnet e Mainnet {#testnet-and-mainnet}

Signum ha due reti:

- la **Mainnet**, dove i SIGNA hanno valore reale;
- la **Testnet**, una copia per fare prove, dove i SIGNA sono gratuiti e non valgono nulla.

Creerai e testerai in Studio, distribuirai sulla Testnet per provare davvero il tuo
contratto e solo dopo passerai alla Mainnet.

## Cosa sono SmartC e SmartC Studio {#what-smartc-and-smartc-studio-are}

I contratti su Signum si scrivono in **SmartC**, un linguaggio di programmazione simile
al C. **SmartC Studio** è il posto dove scriverli: controlla il tuo codice, esegue i
test, simula la blockchain così puoi vedere il tuo contratto al lavoro e lo pubblica
quando sei pronto.

## Avanti {#next}

Non ti serve altra teoria per iniziare. Prova la
[guida rapida](/it/quick-start/): ti accompagna in un esempio già pronto. Quando vuoi
sapere perché i contratti funzionano così, leggi
[Concetti di Signum e AT](/it/start-here/concepts/).
