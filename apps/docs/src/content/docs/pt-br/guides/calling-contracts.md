---
title: Chamando contratos
description: "Envie a um contrato implantado uma chamada de método: pelo console do Signum Sandbox ou em JavaScript com signumjs."
---

## Para que serve {#what-this-is-for}

Depois que um contrato é implantado, pessoas e programas o usam enviando transações a
ele. Este guia mostra como chamar os métodos de um contrato: à mão, pelo
[Signum Sandbox](/pt-br/guides/sandbox/), e do seu próprio JavaScript ou TypeScript com
o [signumjs](https://github.com/signum-network/signumjs). Os exemplos usam o Tip Jar do
[início rápido](/pt-br/quick-start/).

## Como funciona {#how-it-works}

Um contrato não tem funções que você possa chamar diretamente. Uma "chamada de método"
é uma transação comum para a conta do contrato:

- **O valor** precisa ser pelo menos o **valor de ativação** do contrato, senão o
  contrato fica com as SIGNA e não roda. O que passar disso é o que o contrato enxerga
  com `getAmount()`.
- **A mensagem** carrega o método e seus argumentos, em blocos de 8 bytes. Por
  convenção, o primeiro bloco é o **código de método** (o contrato o lê como
  `message[0]` e despacha por ele), e os blocos seguintes são os argumentos
  (`message[1]`, `message[2]`, …). Cada bloco é um número, escrito em little-endian:
  um valor, um ID de conta, uma flag ou até 8 bytes de texto.
- **Nada volta.** O contrato roda quando um bloco é forjado depois que a transação
  chegou. Os efeitos dele (memória alterada, entradas de map, pagamentos que ele envia)
  são o que você olha depois, no [inspetor](/pt-br/guides/simulating/#inspect-a-deployed-contract).

O Tip Jar tem um método, `WITHDRAW` (código `1`), e nenhum argumento:

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

Então um pedido de saque é 0,25 SIGNA (o valor de ativação) com a mensagem
`0100000000000000`: o número 1 em 8 bytes little-endian. Uma gorjeta é só SIGNA, sem
mensagem.

:::tip
Antes de chamar um contrato em uma rede, experimente a mesma chamada em um
[cenário do simulador](/pt-br/guides/simulating/#write-a-scenario) ou em um
[teste](/pt-br/guides/testing/). Eles recebem a mensagem na mesma forma.
:::

## Pelo Sandbox {#from-the-sandbox}

O console do Sandbox envia chamadas de contrato sem nenhum código:

1. Abra a gaveta **Send** e escolha **Payment**.
2. Escolha a conta em **From** e informe o endereço do contrato em **To**. O Sandbox
   reconhece um contrato: mostra o nome dele e "runs at … SIGNA or more" e preenche
   esse valor de ativação para você.
3. Ative **Attach a message**, mantenha **Arguments** selecionado e clique em
   **Add argument** para cada bloco de 8 bytes, na ordem em que o contrato os lê.
   Cada um é um **Integer**, um **Address**, um **Boolean** ou um **Short text
   (≤ 8 bytes)**. O primeiro é o código de método.
4. Confira o hex que o Sandbox mostra sob os argumentos e clique em **Send**.
5. Clique em **Forge** e depois em **Forge** de novo: o primeiro bloco confirma a
   transação, o seguinte deixa o contrato rodar.

Para o saque do Tip Jar: um argumento **Integer** com o valor `1`, enviado pela conta
que o implantou. O hex fica `0100000000000000`.

Depois, veja o resultado na aba **Contracts** do Sandbox ou no inspetor do Studio (rede
**Testnet local**): `unpaidTips` voltou a 0 e o saldo do criador aumentou.

## Em JavaScript com signumjs {#from-javascript-with-signumjs}

`ledger.contract.callContractMethod` monta a transação para você: `methodId` é o
primeiro bloco de 8 bytes e `methodArgs` são os que vêm depois dele.

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### Assinada pela XT Wallet (qualquer rede) {#signed-by-xt-wallet-any-network}

Em um aplicativo web, deixe a carteira do usuário assinar. Passe apenas a chave pública,
e o signumjs devolve a transação não assinada para a XT Wallet confirmar. A chave
privada nunca toca no seu código.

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

Os argumentos vão em `methodArgs`, um por bloco de 8 bytes, como números ou strings
decimais: por exemplo `methodArgs: ["500000000", recipientAccountId]` para um método
que recebe um valor e uma conta.

### Assinada por um script (somente Sandbox) {#signed-by-a-script-sandbox-only}

Para scripts e verificações automatizadas no Sandbox, assine com a frase secreta de uma
conta do Sandbox. Execute com Node, Bun ou Deno.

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
Use isto somente com contas do Sandbox. Um script que guarda a frase secreta ou a chave
privada de uma conta real pode gastar tudo o que há nessa conta; para redes reais, deixe
uma carteira assinar, como mostrado acima.
:::

## Verificar o resultado {#check-the-result}

Uma chamada só tem efeito depois que o contrato rodou, um bloco após a confirmação da
transação. Então:

- abra o contrato no [inspetor](/pt-br/guides/simulating/#inspect-a-deployed-contract)
  do Studio: a pilha de dados mostra as variáveis e a aba **Mapas** mostra as entradas
  de map;
- ou leia-as com o signumjs: `ledger.contract.getContract(id)` retorna o estado do
  contrato e `ledger.contract.getSingleContractMapValue(…)` retorna uma entrada de map.

Se nada mudou, confira os suspeitos de sempre: o valor estava abaixo do valor de
ativação, o código de método não corresponde ao `#define` do contrato, os argumentos
estão na ordem errada ou nenhum bloco foi forjado desde então.
