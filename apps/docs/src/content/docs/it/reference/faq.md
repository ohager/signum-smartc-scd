---
title: FAQ e risoluzione dei problemi
description: Risposte alle domande e ai problemi più comuni.
---

## Progetti e dati {#projects-and-data}

### Dove sono salvati i miei progetti? {#where-are-my-projects-stored}

In questo browser, su questo computer. Non viene caricato nulla, a meno che tu non
colleghi un progetto a GitHub o distribuisca un contratto. Un altro browser, un altro
computer o una finestra privata non vedranno i tuoi progetti. Vedi
[Progetti e file](/it/guides/projects-and-files/).

### Come faccio il backup di un progetto? {#how-do-i-back-up-a-project}

Usa **Scarica (zip)** sulla cartella del progetto, oppure mantieni il progetto
sincronizzato con [GitHub](/it/guides/github-sync/). Per ripristinarlo, usa
**Importa** nella home page e scegli lo ZIP.

### I miei progetti sono spariti. {#my-projects-are-gone}

Cancellare i dati del sito dal browser (cookie e dati dei siti, oppure «cancella dati
di navigazione» per tutto il periodo) li elimina, e lo fa anche una finestra privata
una volta chiusa. Se hai uno ZIP o un collegamento a GitHub, importali di nuovo. Fai
backup con regolarità: Studio è in alpha.

## Scrittura e compilazione {#writing-and-compiling}

### Compila è disattivato. {#compile-is-greyed-out}

Il contratto ha un errore del compilatore. La barra degli strumenti dell'editor mostra
il messaggio e la riga è segnata in rosso. Correggilo e il pulsante torna disponibile.

### Il compilatore accetta il mio codice, ma ci sono avvisi gialli. {#the-compiler-accepts-my-code-but-there-are-yellow-warnings}

Sono avvisi del lint: codice che funziona ma ha un punto debole noto. Passa il mouse
sull'indicatore per vederne il motivo e una correzione suggerita. Vedi
[Scrivere il codice](/it/guides/writing-code/#fix-lint-warnings).

### Quale dovrebbe essere l'importo di attivazione? {#what-should-the-activation-amount-be}

Almeno il costo della singola transazione più costosa. L'analisi del gas avvisa
quando è troppo basso e suggerisce un valore. Vedi
[Dimensionare l'importo di attivazione](/it/guides/writing-code/#size-the-activation-amount).

## Test e simulazione {#testing-and-simulating}

### Il mio test fallisce con valori che non mi aspetto. {#my-test-fails-with-values-i-dont-expect}

Guarda i valori mostrati alla fine di ogni riga dopo l'esecuzione e fai clic su di essi
per ispezionarli. Una causa frequente: l'importo della transazione non include
l'importo di attivazione, quindi il contratto non gira affatto per quella transazione.
Gli importi sono in planck (`1_0000_0000n` = 1 SIGNA).

### Il simulatore dice che il round è finito, ma non succede nient'altro. {#the-simulator-says-the-round-is-over-but-nothing-more-happens}

Il contratto ha gestito il blocco corrente. Fai clic su **⛏ Blocco successivo** per
forgiare il successivo, poi su **▶ Avvia**. Le transazioni arrivano solo con il blocco
per cui sono programmate.

### Il contratto non ha ancora inviato il suo pagamento. {#the-contract-hasnt-sent-its-payment-yet}

I pagamenti inviati da un contratto arrivano con il blocco successivo, sia nel
simulatore sia sulla blockchain.

## Distribuzione {#deploying}

### Devo distribuire sulla Testnet o sulla Mainnet? {#should-i-deploy-to-testnet-or-mainnet}

Prima la Testnet, sempre. I SIGNA della Testnet sono gratuiti e un contratto
distribuito non può essere modificato. Passa alla Mainnet quando il contratto è stato
testato e usato sulla Testnet.

### Studio dice che si aspettava un'altra rete. {#the-studio-says-it-expected-another-network}

XT Wallet è collegato a un nodo di una rete diversa da quella che hai scelto. Cambia
il nodo in XT Wallet, oppure connettiti con l'altra rete in Studio.

### Il mio contratto non si trova subito dopo la distribuzione. {#my-contract-isnt-found-right-after-deploying}

Esiste quando la sua transazione è in un blocco, di solito entro pochi minuti.
Lo dice anche l'inspector, e **Riprova** controlla di nuovo.

### Il mio contratto è troppo grande per essere distribuito. {#my-contract-is-too-large-to-deploy}

Oltre 10 KiB un contratto non può essere distribuito; rendilo più piccolo. Tra 8 e 10
KiB, XT Wallet non può firmarlo e Studio ha bisogno della tua passphrase. Vedi
[Contratti grandi](/it/guides/deploying/#large-contracts).

## Assistente IA {#ai-assistant}

### L'assistente non si collega. {#the-assistant-wont-connect}

Controlla che il tuo agente sia in esecuzione, che la porta nella finestra Collega
assistente corrisponda a quella del relay e che sia collegata una sola scheda di
Studio. La [sezione di risoluzione dei problemi](/it/guides/ai-assistant/#troubleshooting)
della guida dell'assistente tratta i messaggi di errore.

## Ancora bloccato? {#still-stuck}

Segnala un problema o fai una domanda su
[GitHub](https://github.com/ohager/signum-smartc-scd/issues).
