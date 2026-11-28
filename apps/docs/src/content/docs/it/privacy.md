---
title: Privacy
description: "SmartC Studio e questa documentazione non raccolgono nulla su di te: niente account, niente analytics, niente cookie, niente tracciamento."
---

**In breve: non raccogliamo nulla.** SmartC Studio e questa documentazione non hanno
account utente, analytics, tracciamento, pubblicità né cookie. I tuoi progetti
restano nel tuo browser. Questa pagina spiega nel dettaglio che cosa succede ai tuoi
dati, così puoi verificarlo di persona.

_Ultima modifica: 28 novembre 2026._

## Cosa resta nel tuo browser {#what-stays-in-your-browser}

Studio funziona interamente nel tuo browser. Tutto ciò che crei o imposti è conservato
lì, nella memoria del browser stesso, e da nessun'altra parte:

- i tuoi progetti e file (IndexedDB per i contenuti, localStorage per l'elenco dei file);
- le tue impostazioni: tema colori, lingua, layout, reti dell'inspector (localStorage);
- il tuo token GitHub, se usi la [sincronizzazione con GitHub](/it/guides/github-sync/) (localStorage).

Niente di tutto questo ci viene inviato, perché non esiste un «noi» a cui inviarlo:
Studio non ha un server proprio. Cancellare i dati del sito di Studio dal browser
elimina tutto, quindi esporta o sincronizza i progetti che vuoi conservare.

## Con chi parla il tuo browser, e perché {#what-your-browser-talks-to-and-why}

Studio e questa documentazione sono siti statici. Come ogni sito web, vengono serviti
da un host, e alcune funzioni comunicano con servizi che scegli tu. Eccoli tutti:

| Chi | Quando | Cosa riceve |
|---|---|---|
| **Vercel** (ospita Studio e la documentazione) | quando carichi una pagina | il tuo indirizzo IP e i consueti dati della richiesta (browser, pagina), come fa ogni server web. Non usiamo gli analytics di Vercel e non consultiamo né conserviamo questi log. |
| **Nodi Signum** | quando colleghi un wallet, distribuisci, ispezioni un contratto o controlli le distribuzioni | le richieste relative: il tuo ID account, gli ID dei contratti, le transazioni. Quale nodo usare dipende da te: quello del tuo wallet, un nodo pubblico predefinito (`europe.signum.network`, `europe3.testnet.signum.network`), uno tuo, oppure la [Sandbox](/it/guides/sandbox/) sul tuo computer. |
| **GitHub** (`api.github.com`) | solo se usi la sincronizzazione con GitHub | il tuo token e il contenuto del repository che invii o scarichi. |
| **Il relay dell'assistente IA** | solo se colleghi l'[assistente IA](/it/guides/ai-assistant/) | gira sul tuo computer (`127.0.0.1`); ciò che inoltra dipende dallo strumento IA che gli colleghi. |

I font sono inclusi in Studio e nella documentazione, quindi nessun servizio di font
vede la tua visita. I link ad altri siti (l'explorer dei blocchi, GitHub, la
documentazione di Signum) ti portano lì solo quando ci fai clic.

## Il tuo wallet e le passphrase {#your-wallet-and-passphrases}

Il tuo wallet (XT Wallet) custodisce le tue chiavi; Studio non le vede mai. Prepara le
transazioni e il wallet ti chiede di confermarle.

L'unica eccezione è la distribuzione di un contratto grande (da 8 a 10 KiB), che XT
Wallet non può firmare. In quel caso Studio invia la passphrase che inserisci dal tuo
browser direttamente al nodo Signum a cui è collegato il tuo wallet, che firma la
transazione. **Non** arriva mai all'host di Studio, non viene salvata e Studio non la
registra nei log.
Vedi [Dove va la tua passphrase](/it/guides/deploying/#where-your-passphrase-goes).

## Gli smart contract che distribuisci {#the-smart-contracts-you-deploy}

Una blockchain è pubblica per natura. Tutto ciò che distribuisci su Signum, e ogni
transazione che invii, è visibile a tutti, per sempre, e non può essere cancellato. È
la natura della rete, non qualcosa che Studio possa cambiare.

## Domande {#questions}

Scrivi nelle [issue GitHub](https://github.com/ohager/signum-smartc-scd/issues) del progetto.
Se questa informativa cambia, la modifica è visibile nella cronologia pubblica del
progetto e la data qui sopra viene aggiornata.
