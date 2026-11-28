---
title: Llamar a contratos
description: "Envía una llamada de método a un contrato desplegado: desde la consola del Signum Sandbox o desde JavaScript con signumjs."
---

## Para qué sirve {#what-this-is-for}

Una vez desplegado un contrato, las personas y los programas lo usan enviándole
transacciones. Esta guía muestra cómo llamar a los métodos de un contrato: a mano desde
el [Signum Sandbox](/es/guides/sandbox/) y desde tu propio JavaScript o TypeScript con
[signumjs](https://github.com/signum-network/signumjs). Los ejemplos usan el Tip Jar de
la [guía rápida](/es/quick-start/).

## Cómo funciona {#how-it-works}

Un contrato no tiene funciones a las que se pueda llamar directamente. Una "llamada de
método" es una transacción normal dirigida a la cuenta del contrato:

- **El importe** debe ser al menos el **importe de activación** del contrato; si no, el
  contrato se queda con los SIGNA y no se ejecuta. Lo que haya por encima es lo que el
  contrato ve con `getAmount()`.
- **El mensaje** lleva el método y sus argumentos, en bloques de 8 bytes. Por
  convención, el primer bloque es el **código de método** (el contrato lo lee como
  `message[0]` y despacha según él) y los siguientes bloques son los argumentos
  (`message[1]`, `message[2]`, …). Cada bloque es un número escrito en little-endian:
  un importe, un id de cuenta, una bandera o hasta 8 bytes de texto.
- **No devuelve nada.** El contrato se ejecuta cuando se forja un bloque después de que
  llegue la transacción. Sus efectos (memoria modificada, entradas de mapa, pagos que
  envía) son lo que miras después, en el [inspector](/es/guides/simulating/#inspect-a-deployed-contract).

El Tip Jar tiene un método, `WITHDRAW` (código `1`), y ningún argumento:

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

Así que una solicitud de retirada son 0,25 SIGNA (su importe de activación) con el
mensaje `0100000000000000`: el número 1 en 8 bytes little-endian. Una propina es solo
SIGNA, sin mensaje.

:::tip
Antes de llamar a un contrato en una red, prueba la misma llamada en un
[escenario del simulador](/es/guides/simulating/#write-a-scenario) o en una
[prueba](/es/guides/testing/). Aceptan el mensaje en la misma forma.
:::

## Desde el Sandbox {#from-the-sandbox}

La consola del Sandbox envía llamadas a contratos sin ningún código:

1. Abre el panel **Send** y elige **Payment**.
2. Elige la cuenta en **From** e introduce la dirección del contrato en **To**. El
   Sandbox reconoce un contrato: muestra su nombre y "runs at … SIGNA or more", y rellena
   por ti ese importe de activación.
3. Activa **Attach a message**, deja seleccionado **Arguments** y haz clic en
   **Add argument** por cada bloque de 8 bytes, en el orden en que los lee el contrato.
   Cada uno es un **Integer**, una **Address**, un **Boolean** o un **Short text
   (≤ 8 bytes)**. El primero es el código de método.
4. Comprueba el hexadecimal que el Sandbox muestra bajo los argumentos y haz clic en
   **Send**.
5. Haz clic en **Forge** y de nuevo en **Forge**: el primer bloque confirma la
   transacción y el siguiente permite que el contrato se ejecute.

Para la retirada del Tip Jar: un argumento **Integer** con el valor `1`, enviado desde
la cuenta que lo desplegó. El hexadecimal es `0100000000000000`.

Después, mira el resultado en la pestaña **Contracts** del Sandbox o en el inspector de
Studio (red **Testnet local**): `unpaidTips` vuelve a 0 y el saldo del creador ha
subido.

## Desde JavaScript con signumjs {#from-javascript-with-signumjs}

`ledger.contract.callContractMethod` construye la transacción por ti: `methodId` es el
primer bloque de 8 bytes y `methodArgs` los que vienen después.

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### Firmada por XT Wallet (cualquier red) {#signed-by-xt-wallet-any-network}

En una aplicación web, deja que firme la billetera del usuario. Pasa solo la clave
pública y signumjs devuelve la transacción sin firmar para que XT Wallet la confirme. La
clave privada nunca toca tu código.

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

Los argumentos van en `methodArgs`, uno por cada bloque de 8 bytes, como números o
cadenas decimales: por ejemplo `methodArgs: ["500000000", recipientAccountId]` para un
método que recibe un importe y una cuenta.

### Firmada por un script (solo Sandbox) {#signed-by-a-script-sandbox-only}

Para scripts y comprobaciones automatizadas contra el Sandbox, firma con la frase de
contraseña de una cuenta del Sandbox. Ejecútalo con Node, Bun o Deno.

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
Usa esto solo con cuentas del Sandbox. Un script que guarda la frase de contraseña o la
clave privada de una cuenta real puede gastar todo lo que hay en esa cuenta; para redes
reales, deja que firme una billetera, como se ha mostrado arriba.
:::

## Comprobar el resultado {#check-the-result}

Una llamada solo surte efecto cuando el contrato se ha ejecutado, un bloque después de
que se confirme la transacción. Entonces:

- abre el contrato en el [inspector](/es/guides/simulating/#inspect-a-deployed-contract)
  de Studio: la pila de datos muestra las variables y la pestaña **Mapas** las entradas
  de mapa;
- o léelas con signumjs: `ledger.contract.getContract(id)` devuelve el estado del
  contrato y `ledger.contract.getSingleContractMapValue(…)` una entrada de mapa.

Si nada ha cambiado, revisa los sospechosos habituales: el importe era inferior al
importe de activación, el código de método no coincide con el `#define` del contrato,
los argumentos están en el orden equivocado o no se ha forjado ningún bloque desde
entonces.
