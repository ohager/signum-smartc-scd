---
title: Виклик контрактів
description: "Надішліть розгорнутому контракту виклик методу: з консолі Signum Sandbox або з JavaScript за допомогою signumjs."
---

## Для чого це потрібно {#what-this-is-for}

Коли контракт розгорнуто, люди й програми користуються ним, надсилаючи йому транзакції.
Цей посібник показує, як викликати методи контракту: вручну з
[Signum Sandbox](/uk/guides/sandbox/) і зі свого JavaScript чи TypeScript за допомогою
[signumjs](https://github.com/signum-network/signumjs). У прикладах використано Tip Jar зі
[швидкого старту](/uk/quick-start/).

## Як це працює {#how-it-works}

У контракту немає функцій, які можна викликати безпосередньо. «Виклик методу» — це звичайна
транзакція на обліковий запис контракту:

- **Сума** має бути не меншою за **суму активації** контракту, інакше контракт залишить
  SIGNA собі й не запуститься. Усе понад неї — це те, що контракт бачить через
  `getAmount()`.
- **Повідомлення** несе метод і його аргументи блоками по 8 байтів. За домовленістю
  перший блок — це **код методу** (контракт читає його як `message[0]` і розподіляє
  виконання за ним), а наступні блоки — аргументи (`message[1]`, `message[2]`, …). Кожен
  блок — це число, записане в порядку little-endian: сума, ID облікового запису, прапорець
  або до 8 байтів тексту.
- **Нічого не повертається.** Контракт виконується, коли кується блок після надходження
  транзакції. Його наслідки (змінена пам'ять, записи мап, платежі, які він надсилає) ви
  дивитеся потім в [інспекторі](/uk/guides/simulating/#inspect-a-deployed-contract).

У Tip Jar є один метод, `WITHDRAW` (код `1`), без аргументів:

```c
#define WITHDRAW 1
// …
if (currentTx.message[0] == WITHDRAW) {
    withdraw();
}
```

Тож запит на виплату — це 0,25 SIGNA (його сума активації) з повідомленням
`0100000000000000`: число 1 у 8 байтах little-endian. Чайові — це просто SIGNA, без
повідомлення.

:::tip
Перш ніж викликати контракт у мережі, спробуйте той самий виклик у
[сценарії симулятора](/uk/guides/simulating/#write-a-scenario) або
[тесті](/uk/guides/testing/). Вони приймають повідомлення в тій самій формі.
:::

## З Sandbox {#from-the-sandbox}

Консоль Sandbox надсилає виклики контрактів без жодного коду:

1. Відкрийте панель **Send** і виберіть **Payment**.
2. Виберіть обліковий запис у **From** і введіть адресу контракту в **To**. Sandbox
   розпізнає контракт: показує його назву та «runs at … SIGNA or more» і сам підставляє
   цю суму активації.
3. Увімкніть **Attach a message**, залиште вибраним **Arguments** і натискайте
   **Add argument** для кожного 8-байтового блока, у порядку, в якому їх читає контракт.
   Кожен — це **Integer**, **Address**, **Boolean** або **Short text
   (≤ 8 bytes)**. Перший — це код методу.
4. Перевірте hex, який Sandbox показує під аргументами, потім натисніть **Send**.
5. Натисніть **Forge**, потім **Forge** ще раз: перший блок підтверджує транзакцію,
   наступний дає контракту виконатися.

Для виплати Tip Jar: один аргумент **Integer** зі значенням `1`, надісланий з облікового
запису, який його розгорнув. Hex читається як `0100000000000000`.

Потім подивіться результат на вкладці **Contracts** у Sandbox або в інспекторі Studio
(мережа **Локальний тестнет**): `unpaidTips` знову дорівнює 0, а баланс творця зріс.

## З JavaScript за допомогою signumjs {#from-javascript-with-signumjs}

`ledger.contract.callContractMethod` будує транзакцію за вас: `methodId` — це перший
8-байтовий блок, `methodArgs` — наступні за ним.

```bash
npm install @signumjs/core @signumjs/util @signumjs/wallets @signumjs/crypto
```

### Підписує XT Wallet (будь-яка мережа) {#signed-by-xt-wallet-any-network}

У вебзастосунку нехай підписує гаманець користувача. Передайте лише відкритий ключ, і
signumjs поверне непідписану транзакцію для підтвердження в XT Wallet. Закритий ключ
ніколи не потрапляє у ваш код.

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

Аргументи йдуть у `methodArgs`, по одному на 8-байтовий блок, як числа чи десяткові
рядки: наприклад, `methodArgs: ["500000000", recipientAccountId]` для методу, що приймає
суму та обліковий запис.

### Підписує скрипт (лише Sandbox) {#signed-by-a-script-sandbox-only}

Для скриптів і автоматичних перевірок проти Sandbox підписуйте парольною фразою
облікового запису Sandbox. Запускайте через Node, Bun або Deno.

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
Використовуйте це лише з обліковими записами Sandbox. Скрипт, який зберігає парольну
фразу чи закритий ключ справжнього облікового запису, може витратити все, що на ньому є;
для справжніх мереж нехай підписує гаманець, як показано вище.
:::

## Перевірка результату {#check-the-result}

Виклик набуває чинності лише тоді, коли контракт виконався, — через один блок після
підтвердження транзакції. Потім:

- відкрийте контракт в [інспекторі](/uk/guides/simulating/#inspect-a-deployed-contract)
  Studio: стек даних показує змінні, вкладка **Мапи** — записи мап;
- або прочитайте їх через signumjs: `ledger.contract.getContract(id)` повертає стан
  контракту, а `ledger.contract.getSingleContractMapValue(…)` — один запис мапи.

Якщо нічого не змінилося, перевірте звичайних підозрюваних: сума була меншою за суму
активації, код методу не збігається з `#define` контракту, аргументи йдуть у неправильному
порядку або відтоді не було викуто жодного блоку.
