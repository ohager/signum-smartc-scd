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

Um cenário é um arquivo `.scenario.json`:

```json
{
  "version": 2,
  "creator": "555",
  "accounts": [
    { "id": "1001", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "block": 1, "sender": "1001", "amount": "2_2500_0000" },
    { "block": 2, "sender": "555", "amount": "2500_0000", "messageHex": "0100000000000000" }
  ]
}
```

| Campo          | Significado                                                                |
| -------------- | -------------------------------------------------------------------------- |
| `creator`      | A conta que implanta o contrato                                            |
| `accounts`     | Contas e seus saldos iniciais, em planck (1 SIGNA = `1_0000_0000`)         |
| `transactions` | O que chega ao contrato: `block` (a partir de 1), `sender`, `amount`       |
| `message`      | Opcional: uma mensagem de texto                                            |
| `messageHex`   | Opcional: uma mensagem binária, como um código de método (veja abaixo)     |
| `txId`         | Opcional: um ID de transação fixo; aleatório se omitido                    |

Os números são escritos como strings, e separadores `_` são permitidos. O editor
verifica o arquivo enquanto você digita e não simula um cenário que não consegue ler;
**Simular** na barra de ferramentas do editor de cenários o executa.

`messageHex` guarda a mensagem como números de 8 bytes cada, com o byte menos
significativo primeiro: o código de método `1` é `0100000000000000`, o método `2` com o
argumento `100` é `0200000000000000` seguido de `6400000000000000`. Nos testes,
`asHexMessage([2n, 100n])` monta a mesma string.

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
