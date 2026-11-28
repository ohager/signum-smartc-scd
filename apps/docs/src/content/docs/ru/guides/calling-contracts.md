---
title: Вызов контрактов
description: "Отправьте развёрнутому контракту вызов метода: из консоли Signum Sandbox или из JavaScript с помощью signumjs."
---

## Для чего это нужно {#what-this-is-for}

После развертывания контракта люди и программы пользуются им, отправляя ему
транзакции. Это руководство показывает, как вызывать методы контракта: вручную из
[Signum Sandbox](/ru/guides/sandbox/) и из вашего собственного кода на JavaScript или
TypeScript с помощью [signumjs](https://github.com/signum-network/signumjs). В примерах
используется Tip Jar из [быстрого старта](/ru/quick-start/).

## Как это работает {#how-it-works}

У контракта нет функций, которые можно вызвать напрямую. «Вызов метода» — это
обычная транзакция на аккаунт контракта:

- **Сумма** должна быть не меньше **суммы активации** контракта, иначе контракт
  оставит SIGNA себе и не запустится. Всё, что сверх неё, контракт видит через
  `getAmount()`.
- **Сообщение** несёт метод и его аргументы в блоках по 8 байт. По соглашению первый
  блок — это **код метода** (контракт читает его как `message[0]` и по нему выбирает
  ветку), а следующие блоки — аргументы (`message[1]`, `message[2]`, …). Каждый блок —
  число, записанное в порядке little-endian: сумма, id аккаунта, флаг или до 8 байт
  текста.
- **Ответа нет.** Контракт выполняется, когда после прихода транзакции выковывается
  блок. Его последствия (изменённая память, записи карт, отправленные платежи)
  смотрят потом в [инспекторе](/ru/guides/simulating/#inspect-a-deployed-contract).

У Tip Jar один метод, `WITHDRAW` (код `1`), без аргументов:

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

Значит, запрос на выплату — это 0,25 SIGNA (его сумма активации) с сообщением
`0100000000000000`: число 1 в 8 байтах little-endian. Чаевые — это просто SIGNA без
сообщения.

:::tip
Прежде чем вызывать контракт в сети, попробуйте тот же вызов в
[сценарии симулятора](/ru/guides/simulating/#write-a-scenario) или в
[тесте](/ru/guides/testing/). Сообщение там принимается в той же форме.
:::

## Из Sandbox {#from-the-sandbox}

Консоль Sandbox отправляет вызовы контрактов без какого-либо кода:

1. Откройте панель **Send** и выберите **Payment**.
2. Выберите аккаунт в **From** и введите адрес контракта в **To**. Sandbox распознаёт
   контракт: показывает его имя и «runs at … SIGNA or more» и сам подставляет эту
   сумму активации.
3. Включите **Attach a message**, оставьте выбранным **Arguments** и нажмите
   **Add argument** для каждого 8-байтного блока в порядке, в котором их читает
   контракт. Каждый из них — это **Integer**, **Address**, **Boolean** или **Short
   text (≤ 8 bytes)**. Первый — код метода.
4. Проверьте hex, который Sandbox показывает под аргументами, и нажмите **Send**.
5. Нажмите **Forge**, затем **Forge** ещё раз: первый блок подтверждает транзакцию,
   следующий позволяет контракту выполниться.

Для выплаты Tip Jar: один аргумент **Integer** со значением `1`, отправленный с
аккаунта, который его развернул. Hex выглядит как `0100000000000000`.

Затем посмотрите результат на вкладке **Contracts** в Sandbox или в инспекторе Studio
(сеть **Local testnet**): `unpaidTips` снова равно 0, а баланс создателя вырос.

## Из JavaScript с signumjs {#from-javascript-with-signumjs}

`ledger.contract.callContractMethod` строит транзакцию за вас: `methodId` — это первый
8-байтный блок, `methodArgs` — следующие за ним.

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### Подпись через XT Wallet (любая сеть) {#signed-by-xt-wallet-any-network}

В веб-приложении позвольте подписывать кошельку пользователя. Передайте только
публичный ключ, и signumjs вернёт неподписанную транзакцию, которую XT Wallet
подтвердит. Приватный ключ никогда не попадает в ваш код.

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

Аргументы передаются в `methodArgs`, по одному на каждый 8-байтный блок, числами или
десятичными строками: например, `methodArgs: ["500000000", recipientAccountId]` для
метода, который принимает сумму и аккаунт.

### Подпись скриптом (только Sandbox) {#signed-by-a-script-sandbox-only}

Для скриптов и автоматических проверок в Sandbox подписывайте парольной фразой
аккаунта Sandbox. Запускайте через Node, Bun или Deno.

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
Используйте это только с аккаунтами Sandbox. Скрипт, который хранит парольную фразу
или приватный ключ настоящего аккаунта, может потратить всё, что на нём лежит; для
настоящих сетей пусть подписывает кошелёк, как показано выше.
:::

## Проверка результата {#check-the-result}

Вызов вступает в силу, только когда контракт выполнился, то есть через блок после
подтверждения транзакции. Затем:

- откройте контракт в [инспекторе](/ru/guides/simulating/#inspect-a-deployed-contract) Studio:
  стек данных показывает переменные, вкладка **Карты** — записи карт;
- или прочитайте их через signumjs: `ledger.contract.getContract(id)` возвращает
  состояние контракта, а `ledger.contract.getSingleContractMapValue(…)` — одну запись
  карты.

Если ничего не изменилось, проверьте обычных подозреваемых: сумма была меньше суммы
активации, код метода не совпадает с `#define` контракта, аргументы идут в неверном
порядке или с тех пор не выковано ни одного блока.
