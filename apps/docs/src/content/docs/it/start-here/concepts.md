---
title: Concetti di Signum e AT per sviluppatori
description: "Il modello AT di Signum per sviluppatori: attivazione, commissioni, messaggi, map e limiti."
---

Gli smart contract di Signum sono **Automated Transactions (AT)**, programmi per la
macchina virtuale CIYAM AT. Se conosci Ethereum, molte cose ti saranno familiari e
alcune funzionano in modo piuttosto diverso. Questa pagina copre ciò che ti serve per
scrivere contratti che funzionano e non sprecano SIGNA. Per il linguaggio SmartC in sé,
vedi il [repository di SmartC](https://github.com/deleterium/SmartC).

## Un contratto è un account {#a-contract-is-an-account}

Un contratto distribuito ha un proprio ID account e un proprio saldo. Può ricevere
SIGNA e token, inviarli e mantenere uno stato. Nessuno ne possiede la passphrase: solo
il suo codice muove i suoi fondi. Una volta distribuito, il codice non può essere
modificato. Una nuova versione significa un nuovo contratto.

## I contratti girano sulle transazioni, blocco dopo blocco {#contracts-run-on-transactions-block-by-block}

Un contratto non fa nulla da solo. Gira quando gli sono arrivate delle transazioni,
nel blocco successivo (su Signum un blocco arriva circa ogni quattro minuti). A quel
punto possono essercene in attesa diverse, quindi un contratto le gestisce in un ciclo:

```c
while ((currentTx.txId = getNextTx()) != 0) {
    // read sender, amount and message of this transaction, then act on it
}
```

**Svuota sempre l'intera coda.** Una transazione che salti resta lì per l'esecuzione
successiva, spesso con uno stato ormai cambiato.

In Studio: il [simulatore](/it/guides/simulating/) rende i blocchi espliciti; li forgi
uno a uno con **⛏ Blocco successivo**.

## Importo di attivazione e commissioni {#activation-amount-and-fees}

Eseguire un contratto costa SIGNA, pagati per **passo**:

- una normale istruzione AT costa 1 passo, la chiamata a una funzione API integrata
  (`getNextTx`, `getSender`, `sendAmount`, accesso alle map, …) costa 10 passi;
- un passo costa 0,001 SIGNA;
- un'esecuzione può richiedere al massimo 100 000 passi.

Chi paga? Ogni transazione verso il contratto deve portare almeno il suo
**importo di attivazione** (`#program activationAmount`). Quello copre l'esecuzione; il
resto dell'importo è ciò che il mittente invia davvero. `getAmount(txId)` restituisce
l'importo al di sopra dell'importo di attivazione.

Se un'esecuzione richiede più di quanto il contratto possa pagare, si ferma a metà e
prosegue quando arriva altro SIGNA (il contratto è **congelato**). Dimensiona quindi
l'importo di attivazione sul **caso peggiore** di una singola transazione. L'
[analisi del gas](/it/guides/writing-code/#size-the-activation-amount) di Studio lo fa
per te, e le chiamate API sono la leva principale per rendere i contratti più economici.

## Messaggi e codici metodo {#messages-and-method-codes}

Dall'esterno non esistono chiamate di funzione. Una transazione porta un **messaggio**
e il contratto decide che cosa significa. Una pagina di messaggio è di 32 byte, letta
come quattro numeri a 64 bit:

```c
readMessage(currentTx.txId, 0, currentTx.message);   // page 0 → message[0..3]
switch (currentTx.message[0]) {                       // the method code
    case METHOD_DEPOSIT:  deposit(currentTx.message[1]); break;
    case METHOD_WITHDRAW: withdraw(); break;
    default:              /* refund or ignore unknown methods */ break;
}
```

Per convenzione il primo numero è il **codice metodo**, gli altri sono argomenti.
I messaggi più lunghi occupano più pagine (`readMessage(txId, 1, buffer)` e così via).

In Studio: i test inviano messaggi con `asHexMessage([method, arg])`, gli scenari con
`messageHex`; vedi [Test](/it/guides/testing/) e
[Simulazione](/it/guides/simulating/#write-a-scenario).

## Stato: variabili e map {#state-variables-and-maps}

Un contratto ha due tipi di stato:

- **Variabili**: slot di memoria fissi (lo stack dei dati), dichiarati come `long`
  (intero a 64 bit) o `fixed` (virgola fissa a 64 bit con 8 decimali, comoda per gli
  importi in SIGNA).
- **Map**: archiviazione chiave/chiave/valore. `setMapValue(key1, key2, value)` e
  `getMapValue(key1, key2)` salvano e leggono valori a 64 bit; chiunque può leggere
  dall'esterno le map di un contratto, e anche altri contratti. Le map si prestano ai
  dati per account, come i saldi: `key1` indica il tipo di voce, `key2` è l'ID account.

In Studio: il simulatore mostra le variabili, l'inspector mostra variabili e map dei
contratti distribuiti.

## Chi l'ha inviata? I permessi sono affar tuo {#who-sent-it-permissions-are-your-job}

Ogni transazione ti dice chi è il mittente (`getSender`). Non esiste alcun controllo
degli accessi integrato: se solo il proprietario può prelevare, confronta tu il
mittente con il proprietario. Il linter di Studio avvisa quando un handler modifica lo
stato o invia fondi senza controllare il mittente.

## Errori: registra, non lanciare {#errors-record-dont-throw}

Un contratto non può annullare una transazione. Se una richiesta non è valida,
ignorala, rimborsala o registra un codice di errore (per esempio in una map sotto
l'ID della transazione) che il mittente possa leggere. Un errore che il codice non
gestisce, come una divisione per zero, uccide il contratto per sempre, con la perdita
del suo saldo. Una funzione `void catch()` viene eseguita al suo posto e può
chiudere il contratto in modo sicuro.

## Ciclo di vita {#lifecycle}

| Stato         | Significato                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------- |
| **Terminato** | `main()` è terminata o è stato eseguito `exit`; la transazione successiva avvia di nuovo `main()`  |
| **Fermo**     | È stato eseguito `sleep` o `halt`; la prossima esecuzione riprende da lì (`sleep N` attende N blocchi) |
| **Congelato** | Saldo insufficiente per proseguire; riprende quando viene finanziato                               |
| **Morto**     | Un errore non gestito; il contratto non gira mai più                                               |

## Limiti {#limits}

- **Dimensione:** al massimo 10240 byte (10 KiB) di codice compilato. Oltre 8 KiB, XT
  Wallet non può firmare la distribuzione; vedi [Contratti grandi](/it/guides/deploying/#large-contracts).
- **Tipi:** solo `long` e `fixed`. Niente virgola mobile, niente heap, nessuna stringa,
  a parte fino a 8 caratteri impacchettati in un numero.
- **Nessun mondo esterno:** un contratto vede solo la blockchain: transazioni, blocchi,
  account e altri contratti. I dati che vengono da altrove devono arrivare tramite transazioni.
- **Nessuna vera casualità:** la funzione random è prevedibile per un attaccante
  determinato; non basarci esiti di valore.
- **Un'esecuzione è limitata** dai suoi fondi e dal tetto di passi, quindi evita cicli
  che crescono con il numero di utenti.

## Se vieni da Solidity {#coming-from-solidity}

| Ethereum / Solidity                       | Signum / SmartC                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------------ |
| Chiamare una funzione con argomenti       | Inviare una transazione con un messaggio: codice metodo + fino a 3 numeri per pagina |
| Gas pagato dal chiamante, a ogni chiamata | Importo di attivazione portato da ogni transazione                                   |
| Gira nello stesso blocco                  | Gira nel blocco successivo, per tutte le transazioni in attesa                       |
| `require` / `revert`                      | Nessun revert: ignora, rimborsa o registra un errore                                 |
| `mapping(address => uint)`                | `setMapValue(KEY, sender, value)`                                                    |
| `msg.sender`, `msg.value`                 | `getSender(txId)`, `getAmount(txId)`                                                 |
| Proxy aggiornabili                        | Nessun aggiornamento: distribuisci un nuovo contratto                                |

## Avanti {#next}

- [Il tuo primo contratto in 15 minuti](/it/quick-start/)
- [Scrivere il codice](/it/guides/writing-code/) e [Test](/it/guides/testing/)
- [Documentazione di Signum](https://docs.signum.network/signum) per la rete stessa
