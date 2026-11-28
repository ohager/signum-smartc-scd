---
title: Appeler des contrats
description: "Envoyez un appel de méthode à un contrat déployé : depuis la console de la Signum Sandbox, ou en JavaScript avec signumjs."
---

## À quoi cela sert {#what-this-is-for}

Une fois un contrat déployé, des personnes et des programmes l'utilisent en lui envoyant des transactions.
Ce guide montre comment appeler les méthodes d'un contrat : à la main depuis la
[Signum Sandbox](/fr/guides/sandbox/), et depuis votre propre JavaScript ou TypeScript avec
[signumjs](https://github.com/signum-network/signumjs). Les exemples utilisent le Tip Jar
du [démarrage rapide](/fr/quick-start/).

## Comment cela fonctionne {#how-it-works}

Un contrat n'a pas de fonctions que l'on puisse appeler directement. Un « appel de méthode » est une
transaction ordinaire vers le compte du contrat :

- **Le montant** doit être au moins égal au **montant d'activation** du contrat, sinon le
  contrat garde les SIGNA et ne s'exécute pas. Ce qui s'y ajoute est ce que le contrat
  voit avec `getAmount()`.
- **Le message** transporte la méthode et ses arguments, en blocs de 8 octets. Par
  convention, le premier bloc est le **code de méthode** (le contrat le lit comme
  `message[0]` et aiguille selon sa valeur), et les blocs suivants sont les arguments
  (`message[1]`, `message[2]`, …). Chaque bloc est un nombre, écrit en little-endian :
  un montant, un identifiant de compte, un indicateur, ou jusqu'à 8 octets de texte.
- **Rien ne revient.** Le contrat s'exécute quand un bloc est forgé après l'arrivée de la
  transaction. Ses effets (mémoire modifiée, entrées de map, paiements envoyés)
  sont ce que vous regardez ensuite, dans l'[inspecteur](/fr/guides/simulating/#inspect-a-deployed-contract).

Le Tip Jar a une seule méthode, `WITHDRAW` (code `1`), et aucun argument :

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

Une demande de retrait est donc 0,25 SIGNA (son montant d'activation) avec le message
`0100000000000000` : le nombre 1 sur 8 octets little-endian. Un pourboire est simplement des SIGNA, sans
message.

:::tip
Avant d'appeler un contrat sur un réseau, essayez le même appel dans un
[scénario du simulateur](/fr/guides/simulating/#write-a-scenario) ou un
[test](/fr/guides/testing/). Ils prennent le message sous la même forme.
:::

## Depuis la Sandbox {#from-the-sandbox}

La console de la Sandbox envoie des appels de contrat sans aucun code :

1. Ouvrez le tiroir **Send** et choisissez **Payment**.
2. Choisissez le compte dans **From** et saisissez l'adresse du contrat dans **To**. La
   Sandbox reconnaît un contrat : elle affiche son nom et « runs at … SIGNA or more »,
   et renseigne ce montant d'activation pour vous.
3. Activez **Attach a message**, laissez **Arguments** sélectionné et cliquez sur
   **Add argument** pour chaque bloc de 8 octets, dans l'ordre où le contrat les lit.
   Chacun est un **Integer**, un **Address**, un **Boolean** ou un **Short text
   (≤ 8 bytes)**. Le premier est le code de méthode.
4. Vérifiez l'hexadécimal que la Sandbox affiche sous les arguments, puis cliquez sur **Send**.
5. Cliquez sur **Forge**, puis de nouveau sur **Forge** : le premier bloc confirme la transaction,
   le suivant laisse le contrat s'exécuter.

Pour le retrait du Tip Jar : un argument **Integer** de valeur `1`, envoyé depuis
le compte qui l'a déployé. L'hexadécimal donne `0100000000000000`.

Regardez ensuite le résultat dans l'onglet **Contracts** de la Sandbox ou dans l'inspecteur du Studio
(réseau **Testnet local**) : `unpaidTips` est revenu à 0, et le solde du
créateur a augmenté.

## Depuis JavaScript avec signumjs {#from-javascript-with-signumjs}

`ledger.contract.callContractMethod` construit la transaction pour vous : `methodId` est
le premier bloc de 8 octets, `methodArgs` ceux qui suivent.

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### Signé par XT Wallet (n'importe quel réseau) {#signed-by-xt-wallet-any-network}

Dans une application web, laissez le portefeuille de l'utilisateur signer. Ne passez que la clé publique, et signumjs
renvoie la transaction non signée que XT Wallet confirmera. La clé privée
ne touche jamais votre code.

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

Les arguments vont dans `methodArgs`, un par bloc de 8 octets, sous forme de nombres ou de chaînes décimales :
par exemple `methodArgs: ["500000000", recipientAccountId]` pour une méthode qui prend
un montant et un compte.

### Signé par un script (Sandbox uniquement) {#signed-by-a-script-sandbox-only}

Pour les scripts et les vérifications automatisées sur la Sandbox, signez avec la phrase secrète d'un
compte de la Sandbox. Exécutez-le avec Node, Bun ou Deno.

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
Utilisez ceci uniquement avec des comptes de la Sandbox. Un script qui détient la phrase secrète
ou la clé privée d'un vrai compte peut dépenser tout ce que ce compte contient ; pour les vrais réseaux, laissez un portefeuille
signer comme montré plus haut.
:::

## Vérifier le résultat {#check-the-result}

Un appel ne prend effet qu'une fois le contrat exécuté, un bloc après la
confirmation de la transaction. Ensuite :

- ouvrez le contrat dans l'[inspecteur](/fr/guides/simulating/#inspect-a-deployed-contract) du Studio :
  la pile de données affiche les variables, l'onglet **Maps** les entrées de map ;
- ou lisez-les avec signumjs : `ledger.contract.getContract(id)` renvoie l'état du
  contrat, et `ledger.contract.getSingleContractMapValue(…)` une entrée de map.

Si rien n'a changé, vérifiez les suspects habituels : le montant était inférieur au montant
d'activation, le code de méthode ne correspond pas au `#define` du contrat, les arguments sont dans
le mauvais ordre, ou aucun bloc n'a été forgé depuis.
