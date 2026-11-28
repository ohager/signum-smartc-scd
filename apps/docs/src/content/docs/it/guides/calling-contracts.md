---
title: Chiamare i contratti
description: "Invia a un contratto distribuito la chiamata di un metodo: dalla console della Signum Sandbox o da JavaScript con signumjs."
---

## A cosa serve {#what-this-is-for}

Quando un contratto è distribuito, persone e programmi lo usano inviandogli
transazioni. Questa guida mostra come chiamare i metodi di un contratto: a mano dalla
[Signum Sandbox](/it/guides/sandbox/) e dal tuo codice JavaScript o TypeScript con
[signumjs](https://github.com/signum-network/signumjs). Gli esempi usano il Tip Jar
della [guida rapida](/it/quick-start/).

## Come funziona {#how-it-works}

Un contratto non ha funzioni che si possano chiamare direttamente. La «chiamata di un
metodo» è una normale transazione verso l'account del contratto:

- **L'importo** deve essere almeno l'**importo di attivazione** del contratto, altrimenti
  il contratto tiene i SIGNA e non gira. Ciò che sta sopra è quello che il contratto
  vede con `getAmount()`.
- **Il messaggio** porta il metodo e i suoi argomenti, in blocchi di 8 byte. Per
  convenzione il primo blocco è il **codice metodo** (il contratto lo legge come
  `message[0]` e smista in base a esso) e i blocchi successivi sono gli argomenti
  (`message[1]`, `message[2]`, …). Ogni blocco è un numero, scritto in little-endian:
  un importo, un ID account, un flag o fino a 8 byte di testo.
- **Non torna indietro nulla.** Il contratto gira quando viene forgiato un blocco dopo
  l'arrivo della transazione. Ne guardi gli effetti (memoria modificata, voci di map,
  pagamenti inviati) in seguito, nell'[inspector](/it/guides/simulating/#inspect-a-deployed-contract).

Il Tip Jar ha un solo metodo, `WITHDRAW` (codice `1`), e nessun argomento:

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

Quindi una richiesta di prelievo è 0,25 SIGNA (il suo importo di attivazione) con il
messaggio `0100000000000000`: il numero 1 in 8 byte little-endian. Una mancia è solo
SIGNA, senza messaggio.

:::tip
Prima di chiamare un contratto su una rete, prova la stessa chiamata in uno
[scenario del simulatore](/it/guides/simulating/#write-a-scenario) o in un
[test](/it/guides/testing/). Accettano il messaggio nella stessa forma.
:::

## Dalla Sandbox {#from-the-sandbox}

La console della Sandbox invia chiamate ai contratti senza alcun codice:

1. Apri il pannello **Send** e scegli **Payment**.
2. Scegli l'account in **From** e inserisci l'indirizzo del contratto in **To**. La
   Sandbox riconosce un contratto: mostra il suo nome e «runs at … SIGNA or more», e
   inserisce per te quell'importo di attivazione.
3. Attiva **Attach a message**, lascia selezionato **Arguments** e fai clic su
   **Add argument** per ogni blocco di 8 byte, nell'ordine in cui il contratto li
   legge. Ognuno è un **Integer**, un **Address**, un **Boolean** o un **Short text
   (≤ 8 bytes)**. Il primo è il codice metodo.
4. Controlla l'esadecimale che la Sandbox mostra sotto gli argomenti, poi fai clic su
   **Send**.
5. Fai clic su **Forge**, poi di nuovo su **Forge**: il primo blocco conferma la
   transazione, il successivo fa girare il contratto.

Per il prelievo del Tip Jar: un argomento **Integer** con valore `1`, inviato
dall'account che lo ha distribuito. L'esadecimale è `0100000000000000`.

Poi guarda il risultato nella scheda **Contracts** della Sandbox o nell'inspector di
Studio (rete **Testnet locale**): `unpaidTips` è tornato a 0 e il saldo del creatore
è aumentato.

## Da JavaScript con signumjs {#from-javascript-with-signumjs}

`ledger.contract.callContractMethod` costruisce la transazione per te: `methodId` è
il primo blocco di 8 byte, `methodArgs` quelli che seguono.

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### Firmata da XT Wallet (qualsiasi rete) {#signed-by-xt-wallet-any-network}

In un'app web, lascia che sia il wallet dell'utente a firmare. Passa solo la chiave
pubblica e signumjs restituisce la transazione non firmata, che XT Wallet conferma. La
chiave privata non tocca mai il tuo codice.

```ts
import { LedgerClientFactory, type UnsignedTransaction } from "@signumjs/core";
import { Amount } from "@signumjs/util";
import { ExtensionWallet } from "@signumjs/wallets";

const TIP_JAR = "1234567890123456789"; // the contract's id
const WITHDRAW = "1"; // the method code from the contract

const wallet = new ExtensionWallet();
const connection = await wallet.connect({
  appName: "Tip Jar",
  networkName: "Signum-TESTNET", // "Signum" for Mainnet
});

// Talk to the node the wallet uses.
const ledger = LedgerClientFactory.createClient({ nodeHost: connection.currentNodeHost });
const fees = await ledger.network.getSuggestedFees();

const { unsignedTransactionBytes } = (await ledger.contract.callContractMethod({
  contractId: TIP_JAR,
  methodId: WITHDRAW,
  amountPlanck: Amount.fromSigna(0.25).getPlanck(), // the activation amount
  feePlanck: String(fees.standard),
  senderPublicKey: connection.publicKey,
})) as UnsignedTransaction;

const { transactionId } = await wallet.confirm(unsignedTransactionBytes);
console.log("Sent:", transactionId);
```

Gli argomenti vanno in `methodArgs`, uno per blocco di 8 byte, come numeri o stringhe
decimali: per esempio `methodArgs: ["500000000", recipientAccountId]` per un metodo
che riceve un importo e un account.

### Firmata da uno script (solo Sandbox) {#signed-by-a-script-sandbox-only}

Per script e verifiche automatiche sulla Sandbox, firma con la passphrase di un
account della Sandbox. Eseguilo con Node, Bun o Deno.

```ts
import { LedgerClientFactory } from "@signumjs/core";
import { Crypto, generateSignKeys } from "@signumjs/crypto";
import { NodeJSCryptoAdapter } from "@signumjs/crypto/adapters";
import { Amount } from "@signumjs/util";

Crypto.init(new NodeJSCryptoAdapter());

const ledger = LedgerClientFactory.createClient({ nodeHost: "http://localhost:6876" });

// A Sandbox account's passphrase, from the Sandbox's Accounts tab.
const keys = generateSignKeys(process.env.SANDBOX_PASSPHRASE!);

const result = await ledger.contract.callContractMethod({
  contractId: "1234567890123456789",
  methodId: "1",
  amountPlanck: Amount.fromSigna(0.25).getPlanck(),
  feePlanck: Amount.fromSigna(0.01).getPlanck(),
  senderPublicKey: keys.publicKey,
  senderPrivateKey: keys.signPrivateKey,
});
console.log("Sent:", result);
```

:::danger
Usalo solo con account della Sandbox. Uno script che custodisce la passphrase o la
chiave privata di un account reale può spendere tutto ciò che c'è in quell'account;
per le reti reali lascia firmare a un wallet, come mostrato sopra.
:::

## Controllare il risultato {#check-the-result}

Una chiamata ha effetto solo dopo che il contratto è stato eseguito, un blocco dopo
la conferma della transazione. Poi:

- apri il contratto nell'[inspector](/it/guides/simulating/#inspect-a-deployed-contract) di Studio:
  lo stack dei dati mostra le variabili, la scheda **Map** le voci di map;
- oppure leggile con signumjs: `ledger.contract.getContract(id)` restituisce lo stato
  del contratto e `ledger.contract.getSingleContractMapValue(…)` una voce di map.

Se non è cambiato nulla, controlla i soliti sospetti: l'importo era inferiore
all'importo di attivazione, il codice metodo non corrisponde al `#define` del
contratto, gli argomenti sono nell'ordine sbagliato oppure non è stato forgiato
nessun blocco da allora.
