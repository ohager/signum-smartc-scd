---
title: Testes
description: Escreva e execute testes unitários do seu contrato no Studio.
---

## Para que serve {#what-this-is-for}

Comprovar que seu contrato faz o que deve, antes que ele guarde as SIGNA de alguém. Os
testes rodam em uma fração de segundo, dentro do navegador, sem blockchain, e você pode
executá-los de novo após cada alteração.

## Como funciona {#how-it-works}

Um arquivo de teste (`.test.ts`) fica ao lado do contrato. Cada teste:

1. monta um **cenário**: uma lista de transações, cada uma com uma altura de bloco, um
   remetente e um valor (e, opcionalmente, uma mensagem);
2. **carrega** o contrato em uma blockchain simulada e **executa** o cenário;
3. **verifica** o resultado: variáveis do contrato, entradas de map, as transações que
   o contrato enviou.

Os testes são escritos em TypeScript, no estilo conhecido `describe` / `it` / `expect`
do [Vitest](https://vitest.dev), e usam o pacote
[`signum-smartc-testbed`](https://github.com/ohager/signum-smartc-testbed) para
controlar o contrato. O próprio Studio os executa; não há nada para instalar.

## Escrever um teste {#write-a-test}

**Adicionar arquivo → Teste (.test.ts)** cria um arquivo inicial. Se a pasta tiver um
contrato, o arquivo inicial já o importa:

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { SimulatorTestbed, type TransactionObj } from "signum-smartc-testbed";
import ContractCode from "./my-contract.smart.c?raw";

// Transactions sent to the contract. Block 1 activates it.
const Scenario: TransactionObj[] = [
  { blockheight: 1, amount: 2_0000_0000n, sender: 10n, recipient: 1n },
];

describe("my-contract", () => {
  let testbed: SimulatorTestbed;

  beforeEach(() => {
    testbed = new SimulatorTestbed(Scenario).loadContract(ContractCode).runScenario();
  });

  it("activates", () => {
    expect(testbed.getTransactions().length).toBeGreaterThan(0);
  });
});
```

O que vale saber:

- **Importe o contrato como texto** com o sufixo `?raw`: `./tip-jar.smart.c?raw`.
  Você também pode importar seus próprios arquivos auxiliares `.ts` do mesmo projeto.
- **Os valores são em planck** e escritos como `bigint`: `1_0000_0000n` é 1 SIGNA. Uma
  transação precisa levar pelo menos o valor de ativação do contrato, senão o contrato
  não roda.
- **Quem é quem:** o primeiro contrato que você carrega recebe o ID de conta `1n`, e
  seu criador é `555n`, a menos que você passe outro:
  `loadContract(code, { creator: 777n })`.
- **Mensagens:** passe um código de método e seus argumentos com
  `messageHex: asHexMessage([1n, 100n])` (importe `asHexMessage` de
  `signum-smartc-testbed`), ou um texto com `messageText`.

### Verificar o resultado {#checking-the-result}

| Chamada                                      | Retorna                                            |
| -------------------------------------------- | -------------------------------------------------- |
| `getContractMemoryValue("totalTips")`        | Uma variável do contrato (campos de struct como `currentTx_amount`) |
| `getContractMapValue(key1, key2)`            | Uma entrada de map, `0n` se não definida           |
| `getContractMapValues(key1)`                 | Todas as entradas sob `key1`                       |
| `getTransactions()`                          | Todas as transações da blockchain simulada         |
| `getTransactionsSentByContract(blockheight)` | O que o contrato enviou em um bloco                |
| `getAccount(id)`                             | Uma conta e seu saldo                              |
| `sendTransactionAndGetResponse([tx])`        | Envia mais transações e retorna a resposta do contrato |

As asserções disponíveis são `toBe`, `toEqual`, `toStrictEqual`, `toBeDefined`,
`toBeUndefined`, `toBeNull`, `toBeTruthy`, `toBeFalsy`, `toBeGreaterThan`,
`toBeLessThan`, `toContain`, `toHaveLength`, `toMatchObject` e `toThrow`, cada uma
com `.not`. Além de `describe` e `it` (ou `test`), existem `.skip`, `.only`,
`it.todo` e os hooks `beforeAll` / `afterAll` / `beforeEach` / `afterEach`.

### O que testar {#what-to-test}

Para cada método do seu contrato, mire em pelo menos:

1. o **caminho feliz**: uma entrada correta leva ao estado esperado;
2. a **verificação de permissão**: quem não pode chamar o método não altera nada;
3. **entrada inválida**: valores zero, negativos ou fora do intervalo;
4. **casos-limite**: limites, erro de um a mais ou a menos, saldo vazio.

Os testes do [Tip Jar](/pt-br/quick-start/#test) são um pequeno exemplo dos itens 1 e 2.

### Usar um arquivo de cenário {#use-a-scenario-file}

Um teste pode rodar um cenário do simulador diretamente: importe o arquivo `.scenario.json` e passe as transações dele para o testbed. Veja [Usar o mesmo arquivo em um teste](/pt-br/guides/simulating/#use-the-same-file-in-a-test).

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

## Executar testes {#run-tests}

- **Executar** na barra de ferramentas roda o arquivo inteiro.
- Os ícones de execução na margem rodam um único teste ou todos os testes de um
  `describe`.
- O painel **Resultados** lista cada teste como aprovado, reprovado, ignorado ou com
  tempo esgotado. Uma asserção que falha mostra o que era esperado e o que foi
  recebido; clique nela para ir até a linha.
- O fluxo de trabalho mostra o resultado do projeto: **✓ 3 passaram**, **1 falharam**
  ou **sem testes**.

### Executar todos os testes {#run-all-tests}

Clique em **Testar** no fluxo de trabalho para abrir a página **Testes** do projeto. Ela
executa todos os arquivos de teste do projeto de uma vez e lista cada arquivo com seus
testes que passaram e falharam; um teste que falhou mostra a mensagem. Clique em um
teste que falhou para abrir o arquivo dele exatamente nesse teste, com os resultados já
no editor. **Executar todos** roda a suíte de novo, **Parar** encerra uma execução
antes do fim. A célula **Testar** do fluxo passa a mostrar o resultado do projeto
inteiro.

### Ver os valores {#see-the-values}

Depois de uma execução, o Studio mostra valores no fim das linhas do teste: o que uma
variável continha, o que uma chamada retornou. Clique em um valor para inspecioná-lo no
painel **Valor**. Quando uma linha rodou várias vezes (em um loop ou em um auxiliar
compartilhado), o painel mostra a última execução.

### Percorrer o que um teste fez {#step-through-what-a-test-did}

Selecione um teste e clique em **Simular**: o simulador reproduz as transações que esse
teste enviou, para que você percorra o contrato linha a linha. As asserções não são
reavaliadas enquanto você avança. Veja [Simulação e depuração](/pt-br/guides/simulating/).

### Depurar o próprio código do teste {#debug-the-test-code-itself}

Para definir pontos de interrupção no código do **teste** com o DevTools do navegador,
marque **Execução de depuração (DevTools)** e clique em **Executar**. Abra o DevTools
antes; ele não consegue se conectar a uma execução que já começou. Seu arquivo de teste
aparece no painel Sources, sob o caminho do projeto. Nesse modo, os testes rodam na
própria página, então um contrato que entra em loop infinito congela a aba.
