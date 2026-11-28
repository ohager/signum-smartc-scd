---
title: Glossario
description: I termini usati in SmartC Studio e in questa documentazione.
---

**Account** — Un'identità sulla blockchain con un ID (`S-…`, sulla Testnet `TS-…`) e
un saldo. Controllato da una passphrase o, nel caso di un contratto, dal suo codice.

**Importo di attivazione** — Il minimo che una transazione deve portare per far girare
un contratto. Paga l'esecuzione del codice. Si imposta con `#program activationAmount`.

**AT (Automated Transaction)** — Il nome che Signum dà a uno smart contract e alla
macchina virtuale (CIYAM AT) che lo esegue.

**Assembly** — La forma compilata di un contratto, in istruzioni AT. Il file `.asm`.

**Blocco** — Un lotto di transazioni aggiunto alla blockchain, circa ogni quattro
minuti su Signum. Nel simulatore i blocchi esistono solo quando li forgi.

**Punto di interruzione** — Una riga in cui il simulatore si ferma perché tu possa
guardare lo stato del contratto.

**Hash del codice** — Un'impronta del codice compilato di un contratto. I contratti
con lo stesso codice hanno lo stesso hash del codice.

**Compilare** — Trasformare il sorgente SmartC in assembly.

**Contratto** — Vedi *smart contract*.

**Creatore** — L'account che ha distribuito un contratto.

**Stack dei dati** — La memoria di un contratto: le sue variabili, slot per slot.

**Distribuire** — Pubblicare un contratto sulla blockchain.

**Parametro di distribuzione** — Un valore scritto nella memoria di un contratto quando
viene distribuito, come un proprietario. Si segna nella Label Map.

**Commissione** — Ciò che una transazione costa al mittente, pagato alla rete.

**Forgiare** — Produrre un blocco. Nel simulatore: **⛏ Blocco successivo**.

**Gas** — Nome informale del costo di esecuzione di un contratto, contato in passi.

**Inspector** — La parte di Studio che mostra lo stato in tempo reale dei contratti
distribuiti.

**Label Map** — Un file `.labels.json` che dà un nome agli slot di memoria e alle
chiavi di map di un contratto e ne definisce i formati.

**Registro (ledger)** — Il registro di account, saldi e transazioni; nel simulatore,
quello simulato.

**Lint** — Controlli automatici dei punti deboli noti nel codice che compila.

**Mainnet** — La rete Signum in cui i SIGNA hanno valore reale.

**Map** — L'archiviazione chiave/chiave/valore di un contratto, leggibile dall'esterno.

**Messaggio** — Dati allegati a una transazione. Per i contratti di solito un codice
metodo e degli argomenti.

**Codice metodo** — Il numero all'inizio di un messaggio che dice al contratto che
cosa fare.

**Passphrase** — Le parole segrete che controllano un account.

**Planck** — La più piccola unità di SIGNA: 1 SIGNA = 100 000 000 planck.

**Round** — Un'esecuzione di un contratto, dal risveglio al termine o all'arresto.
Anche: un lotto di lavoro dell'assistente IA.

**Scenario** — Un elenco di transazioni per il simulatore (`.scenario.json`).

**SIGNA** — La valuta di Signum.

**Signum** — La blockchain su cui girano i contratti SmartC.

**Simulatore** — La parte di Studio che esegue un contratto su una blockchain finta.

**Smart contract** — Un programma che vive sulla blockchain in un account tutto suo e
gira quando gli arrivano delle transazioni.

**SmartC** — Il linguaggio simile al C in cui si scrivono i contratti Signum.

**Passo** — L'unità del costo di esecuzione: 1 per istruzione, 10 per chiamata API.

**Testbed** — La libreria che i test usano per eseguire un contratto su una blockchain
simulata (`signum-smartc-testbed`).

**Testnet** — Una rete Signum per fare prove; i suoi SIGNA sono gratuiti e non valgono
nulla.

**Transazione** — Un trasferimento di SIGNA, token o di un messaggio da un account a
un altro.

**Wallet** — Software che custodisce la tua passphrase e firma le transazioni. Studio
funziona con XT Wallet.

**Watchlist** — Un file `.inspect.json` che elenca i contratti distribuiti per
l'inspector.
