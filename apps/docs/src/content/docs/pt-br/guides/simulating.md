---
title: Simulação e depuração
description: Percorra seu contrato passo a passo em uma blockchain simulada com cenários e pontos de interrupção — e inspecione contratos que já foram implantados.
---

## Para que serve {#what-this-is-for}

Ver seu contrato funcionando: executá-lo bloco a bloco em uma blockchain de mentira,
parar em qualquer linha, olhar cada variável e ver o que ele envia. E, depois de
implantado, olhar o contrato real na blockchain.

## Como funciona {#how-it-works}

- Seu contrato roda em uma **cadeia Signum inventada** dentro do navegador. Nada
  acontece na rede real.
- Um **cenário** fornece as transações que o acionam: quem envia o quê, em qual bloco.
- **Os blocos só existem quando você os forja**; é isso que **⛏ Próximo bloco** faz.
  Cada bloco entrega as transações agendadas para ele, e o contrato roda.
- Os **pontos de interrupção** param o contrato em uma linha; **Passo** avança uma
  linha do código-fonte.

## Abrir o simulador {#open-the-simulator}

Clique em **Simular** no fluxo de trabalho. Escolha um cenário na lista **Cenário**, no
topo. Um projeto sem cenário oferece duas formas de entrar: **Criar o primeiro
cenário** ou **Executar passo a passo com o padrão embutido**, uma única transação de
ativação, o suficiente para ver o contrato começar.

**+ Novo** cria outro cenário para este contrato.

## Escrever um cenário {#write-a-scenario}

Um cenário é um arquivo `.scenario.json`. Suas transações usam o formato do próprio simulador, então o mesmo arquivo também roda em um teste (veja abaixo).

```json
{
  "version": 3,
  "accounts": [
    { "id": "1001", "balance": "100_0000_0000", "label": "alice" },
    { "id": "555", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "blockheight": 0, "sender": "1001", "recipient": "1", "amount": "2_2500_0000" },
    { "blockheight": 1, "sender": "555", "recipient": "1", "amount": "2500_0000", "messageArr": ["1"] }
  ]
}
```

| Campo          | Significado                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------- |
| `transactions` | O que acontece: `blockheight` (a partir de 0), `sender`, `recipient`, `amount`                      |
| `messageArr`   | Opcional: a mensagem como números, por ex. `["2", "100"]` para o método 2 com o argumento 100       |
| `messageText`  | Opcional: uma mensagem de texto                                                                     |
| `messageHex`   | Opcional: a mensagem em hex, 8 bytes por número, byte menos significativo primeiro                  |
| `txid`         | Opcional: um id de transação fixo; aleatório se omitido                                             |
| `accounts`     | Opcional: saldos iniciais em planck (1 SIGNA = `1_0000_0000`), para que nenhum saldo fique negativo. Um `label` dá nome à conta na tabela; sem `balance` ele só dá o nome |
| `creator`      | Opcional: a conta que implanta o contrato; `555` se omitido                                         |
| `contractId`   | Opcional: o id do contrato (veja abaixo)                                                            |
| `initializers` | Opcional: valores para os defines `TESTBED_` do contrato, como nos testes                           |

Números são escritos como strings, e separadores `_` são permitidos. O editor verifica o arquivo enquanto você digita e não simula um cenário que não consegue ler; **Simular** na barra de ferramentas do editor de cenários o executa.

O contrato recebe o id de `contractId`; senão, o `recipient` comum a todas as transações; senão, `999`. Se as transações vão para destinatários diferentes, como um pagamento para outra conta, defina `contractId`. Arquivos no formato antigo (`"version": 2`, com `block` a partir de 1) continuam carregando.

`initializers` seguem as regras do testbed: um número JSON é um número, uma string é texto de no máximo 8 caracteres. Ids de conta costumam ser grandes demais para um número JSON; escreva-os como string terminada em `n`, por exemplo `"12345678901234567890n"`.

### Editar como tabela {#edit-it-as-a-table}

O editor de cenários abre um cenário como tabela; **JSON** na barra de ferramentas mostra o próprio arquivo, **Tabela** volta.

- Uma linha por transação: bloco (contado a partir de 1, como no simulador), remetente, destinatário, valor em SIGNA, mensagem e um **?** para a descrição: passe o cursor sobre ele para ler o texto inteiro e clique para editá-lo.
- A mensagem aparece em páginas de quatro números, do jeito que o contrato a lê. Clique em `dec` acima de uma célula para vê-la como `hex` ou `text`; o que você digita é lido nesse formato. O primeiro número mostra o nome do método a partir dos `#define` do contrato, e a seta ao lado escolhe um método.
- Um `label` em `accounts` dá nome a uma conta em todo lugar onde o id dela aparece; o creator e o contrato já têm nome. Uma conta com `label` e sem `balance` não recebe saldo inicial.
- As linhas de comentário `//` logo acima de uma transação são a descrição dela; editar a descrição reescreve essas linhas.
- Cada alteração é salva na hora e só mexe no que você mudou: comentários, espaçamento e a forma de escrever os números continuam como estão.

A tabela lê JSON com comentários. Um arquivo que usa outra sintaxe JSON5, como chaves sem aspas, abre na visualização JSON. Um arquivo no formato antigo (`"version": 2`) é exibido somente para leitura; **Converter para v3** o reescreve no formato atual e mantém os comentários.

### Usar o mesmo arquivo em um teste {#use-the-same-file-in-a-test}

Importe o cenário em um teste e passe as transações dele para o testbed:

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

O testbed numera os contratos a partir de `1`, então um cenário para um teste como este envia para `"recipient": "1"`. Com `loadContract(code, { contractId: 999n })`, use `"999"`.

## Executar e avançar {#run-and-step}

| Controle                | O que faz                                                            |
| ----------------------- | -------------------------------------------------------------------- |
| **▶ Iniciar / Continuar** | Executa até um ponto de interrupção ou até a rodada terminar       |
| **Passo**               | Avança uma linha do código-fonte                                     |
| **Passo por instrução** | Avança uma instrução AT (na visão `asm`)                             |
| **⛏ Próximo bloco**     | Forja o próximo bloco e entrega as transações dele                   |
| **⟳ Redefinir**         | Recomeça o cenário                                                   |

A barra de ferramentas mostra o bloco atual, o status (**pronto**, **executando**,
**parado**, **finalizado** ou **erro**), os passos dados e a linha atual. Quando uma
rodada termina, forje o próximo bloco e clique em **▶ Iniciar** de novo para executá-lo.

Alterne entre **source** e **asm** para acompanhar o contrato em SmartC ou no assembly
AT compilado.

### Pontos de interrupção {#breakpoints}

Clique no número de uma linha para definir ou remover um ponto de interrupção. O painel
**Pontos de interrupção** os lista.

## Olhar por dentro {#look-inside}

**Estado do contrato**, à direita, tem estas abas:

- **Variáveis**: cada variável do contrato e seu valor atual. Os campos de struct
  aparecem como `struct_field`. **mostrar internas** acrescenta as variáveis auxiliares
  do compilador.
- **Registradores**: os registradores AT A e B.
- **Mapas**: as entradas de mapa do contrato, agrupadas por `key1`, cada `key2` com
  seu valor. Inclui o que o bloco em execução já gravou até agora; um valor alterado
  por um passo pisca.
- **Observar**: somente as variáveis que você escolher.
- **Emitidas**: as transações que o contrato enviou, com destinatário e valor.

**Estado do ledger** mostra a blockchain simulada: cada conta com seu saldo (incluindo
o contrato e as taxas pagas) e todas as transações até o momento. Os pagamentos que o
contrato envia chegam com o próximo bloco.

O botão de abrir em outra janela abre um **painel de depuração ao vivo** em uma aba
separada, prático em um segundo monitor.

:::tip
Um teste pode passar suas transações ao simulador: selecione o teste no editor de testes
e clique em **Simular**. Veja [Testes](/pt-br/guides/testing/#step-through-what-a-test-did).
:::

## Inspecionar um contrato implantado {#inspect-a-deployed-contract}

Quando um contrato está na blockchain, o **inspetor** mostra seu estado ao vivo. Crie um
projeto **Inspecionar contrato(s) inteligente(s)** (ou adicione um arquivo **Lista de
observação de inspeção**) e clique em **Adicionar contrato**: informe o ID dele e
escolha a rede (Mainnet, Testnet, uma testnet local, o nó que sua carteira usa ou um nó
personalizado).

Para cada contrato, o inspetor mostra:

- **Visão geral**: nome, descrição, criador, saldo, status (em execução, parado,
  finalizado, congelado ou morto), hash do código, bloco de criação e ativação mínima;
- **Pilha de dados**: a memória bruta, slot a slot, com todas as interpretações de um
  valor;
- **Mapas**: as entradas de map do contrato, por `key1`.

Um **Label Map** (`.labels.json`) dá aos slots brutos os nomes de variável e os
formatos. Depois de implantar pelo Studio, **Inspecionar** na mensagem de sucesso abre o
novo contrato com rótulos gerados a partir do seu código-fonte.
