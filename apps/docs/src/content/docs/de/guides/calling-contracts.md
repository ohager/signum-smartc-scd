---
title: Contracts aufrufen
description: "Einem deployten Contract einen Methodenaufruf senden: aus der Konsole der Signum Sandbox oder aus JavaScript mit signumjs."
---

## Wofür das gut ist {#what-this-is-for}

Sobald ein Contract deployt ist, nutzen Menschen und Programme ihn, indem sie ihm
Transaktionen senden. Diese Anleitung zeigt, wie du die Methoden eines Contracts
aufrufst: von Hand aus der [Signum Sandbox](/de/guides/sandbox/) und aus deinem
eigenen JavaScript oder TypeScript mit
[signumjs](https://github.com/signum-network/signumjs). Die Beispiele verwenden das Tip
Jar aus dem [Schnellstart](/de/quick-start/).

## So funktioniert's {#how-it-works}

Ein Contract hat keine Funktionen, die du direkt aufrufen kannst. Ein
„Methodenaufruf“ ist eine gewöhnliche Transaktion an das Konto des Contracts:

- **Der Betrag** muss mindestens dem **Aktivierungsbetrag** des Contracts entsprechen,
  sonst behält der Contract das SIGNA und läuft nicht. Was darüber liegt, sieht der
  Contract mit `getAmount()`.
- **Die Nachricht** trägt die Methode und ihre Argumente, in Blöcken von 8 Bytes. Per
  Konvention ist der erste Block der **Methodencode** (der Contract liest ihn als
  `message[0]` und verzweigt darauf), und die nächsten Blöcke sind die Argumente
  (`message[1]`, `message[2]`, …). Jeder Block ist eine Zahl, im Little-Endian
  geschrieben: ein Betrag, eine Konto-ID, ein Flag oder bis zu 8 Bytes Text.
- **Es kommt nichts zurück.** Der Contract läuft, wenn nach dem Eintreffen der
  Transaktion ein Block geschmiedet wird. Seine Auswirkungen (geänderter Speicher,
  Map-Einträge, von ihm gesendete Zahlungen) siehst du danach im
  [Inspector](/de/guides/simulating/#inspect-a-deployed-contract).

Das Tip Jar hat eine Methode, `WITHDRAW` (Code `1`), und keine Argumente:

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

Eine Auszahlungsanfrage sind also 0,25 SIGNA (sein Aktivierungsbetrag) mit der
Nachricht `0100000000000000`: die Zahl 1 in 8 Little-Endian-Bytes. Ein Trinkgeld ist
einfach SIGNA, ohne Nachricht.

:::tip
Bevor du einen Contract in einem Netzwerk aufrufst, probiere denselben Aufruf in einem
[Simulator-Szenario](/de/guides/simulating/#write-a-scenario) oder einem
[Test](/de/guides/testing/). Sie nehmen die Nachricht in derselben Form entgegen.
:::

## Aus der Sandbox {#from-the-sandbox}

Die Konsole der Sandbox sendet Contract-Aufrufe ganz ohne Code:

1. Öffne die Schublade **Send** und wähle **Payment**.
2. Wähle bei **From** das Konto und gib bei **To** die Adresse des Contracts ein. Die
   Sandbox erkennt einen Contract: Sie zeigt seinen Namen und „runs at … SIGNA or
   more“ und trägt diesen Aktivierungsbetrag für dich ein.
3. Schalte **Attach a message** ein, lass **Arguments** ausgewählt und klicke für
   jeden 8-Byte-Block auf **Add argument**, in der Reihenfolge, in der der Contract
   sie liest. Jedes ist ein **Integer**, eine **Address**, ein **Boolean** oder ein
   **Short text (≤ 8 bytes)**. Das erste ist der Methodencode.
4. Prüfe das Hex, das die Sandbox unter den Argumenten zeigt, und klicke dann auf
   **Send**.
5. Klicke auf **Forge**, dann noch einmal auf **Forge**: Der erste Block bestätigt die
   Transaktion, der nächste lässt den Contract laufen.

Für die Auszahlung des Tip Jar: ein **Integer**-Argument mit dem Wert `1`, gesendet
von dem Konto, das es deployt hat. Das Hex lautet `0100000000000000`.

Sieh dir dann das Ergebnis im Tab **Contracts** der Sandbox oder im Inspector des
Studios an (Netzwerk **Lokales Testnet**): `unpaidTips` ist wieder 0, und das
Guthaben des Creators ist gestiegen.

## Aus JavaScript mit signumjs {#from-javascript-with-signumjs}

`ledger.contract.callContractMethod` baut die Transaktion für dich: `methodId` ist
der erste 8-Byte-Block, `methodArgs` sind die danach.

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### Von XT Wallet signiert (jedes Netzwerk) {#signed-by-xt-wallet-any-network}

Lass in einer Web-App die Wallet des Nutzers signieren. Übergib nur den öffentlichen
Schlüssel, und signumjs liefert die unsignierte Transaktion, die XT Wallet bestätigt.
Der private Schlüssel berührt deinen Code nie.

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

Argumente gehören in `methodArgs`, eines pro 8-Byte-Block, als Zahlen oder
Dezimal-Strings: zum Beispiel `methodArgs: ["500000000", recipientAccountId]` für eine
Methode, die einen Betrag und ein Konto nimmt.

### Von einem Skript signiert (nur Sandbox) {#signed-by-a-script-sandbox-only}

Für Skripte und automatisierte Prüfungen gegen die Sandbox signierst du mit der
Passphrase eines Sandbox-Kontos. Führe es mit Node, Bun oder Deno aus.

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
Nutze das nur mit Sandbox-Konten. Ein Skript, das die Passphrase oder den privaten
Schlüssel eines echten Kontos hält, kann alles in diesem Konto ausgeben; lass bei
echten Netzwerken eine Wallet signieren, wie oben gezeigt.
:::

## Das Ergebnis prüfen {#check-the-result}

Ein Aufruf wird erst wirksam, wenn der Contract gelaufen ist, einen Block nachdem die
Transaktion bestätigt wurde. Dann:

- öffne den Contract im [Inspector](/de/guides/simulating/#inspect-a-deployed-contract)
  des Studios: Der Data Stack zeigt die Variablen, der Tab **Maps** die Map-Einträge;
- oder lies sie mit signumjs: `ledger.contract.getContract(id)` liefert den Zustand des
  Contracts und `ledger.contract.getSingleContractMapValue(…)` einen Map-Eintrag.

Hat sich nichts geändert, prüfe die üblichen Verdächtigen: Der Betrag lag unter dem
Aktivierungsbetrag, der Methodencode passt nicht zum `#define` des Contracts, die
Argumente stehen in der falschen Reihenfolge, oder seither wurde kein Block
geschmiedet.
