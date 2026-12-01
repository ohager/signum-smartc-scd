---
title: Escrevendo código
description: "O editor SmartC: compilação, lint, análise de gas e documentação ao passar o mouse."
---

## Para que serve {#what-this-is-for}

Escrever e verificar seu contrato: o editor SmartC ajuda enquanto você digita, compila
o contrato no código que roda na blockchain e avisa sobre erros comuns e sobre ficar
sem gas antes mesmo de você implantar.

## Como funciona {#how-it-works}

Você escreve o contrato em **SmartC**, um dialeto de C para contratos inteligentes
Signum. A blockchain não executa o SmartC em si; ela executa **assembly AT** (a máquina
virtual CIYAM AT). **Compilar** transforma seu arquivo `.smart.c` em um arquivo
assembly, `.asm`, ao lado dele.

Enquanto você digita, o Studio verifica o contrato de duas formas:

- **Erros do compilador** — o código não compila. Aparecem como marcadores vermelhos e
  na barra de ferramentas do editor.
- **Lint** — o código compila, mas tem um ponto fraco conhecido, como enviar SIGNA sem
  verificar o saldo. Aparece como aviso, cada um com uma dica de como corrigir.

A **análise de gas** roda quando você clica em **Compilar** ou **Verificar gas**, não enquanto você digita: em contratos com loops longos ela leva alguns segundos. Veja [Dimensionar o valor de ativação](#size-the-activation-amount).

O fluxo de trabalho no topo mostra o resultado como **Escrever ✓ compila** ou o número
de erros.

Para a linguagem em si — sintaxe, tipos, funções embutidas — veja o
[repositório do SmartC](https://github.com/deleterium/SmartC). No editor, passar o
mouse sobre uma função embutida mostra a documentação dela.

## Escrever {#write}

- O **autocompletar** sugere palavras-chave, funções embutidas, suas próprias funções e
  variáveis e campos de struct enquanto você digita.
- Ao **passar o mouse** sobre um nome, você vê o que ele é: uma palavra-chave do SmartC,
  uma função embutida (com o `#include` de que ela precisa, se houver) ou onde sua
  variável ou função foi declarada.
- **Formatar documento** (<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>, no Mac
  <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd>) arruma a indentação.

Um novo contrato (**Adicionar arquivo → Contrato SmartC**) começa a partir de um modelo
com a estrutura que a maioria dos contratos Signum usa: códigos de método como
`#define`, um loop sobre as transações recebidas com `getNextTx()` e um `switch` que
despacha pelo primeiro número da mensagem.

## Compilar {#compile}

Clique em **Compilar** na barra de ferramentas do editor ou pressione
<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd> (no Mac <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>).
O botão fica desativado enquanto o contrato tiver um erro de compilação.

A primeira compilação cria o arquivo `.asm`. Uma compilação posterior o sobrescreve,
então o Studio pergunta antes de substituí-lo. Abra o arquivo `.asm` para ver o
contrato compilado: suas páginas de código e de dados, o layout da memória, rótulos,
código de máquina e hash do código, além da taxa mínima e do valor de ativação.

:::note
Não edite o arquivo `.asm` à mão a menos que seja de propósito: as edições manuais são
sobrescritas pela próxima compilação.
:::

## Corrigir avisos de lint {#fix-lint-warnings}

O linter conhece os erros que custam dinheiro ou travam contratos. Entre outros, ele
sinaliza:

- mudanças de estado ou pagamentos sem verificar **quem enviou** a transação;
- `sendAmount` ou `sendBalance` sem uma **verificação de saldo** antes;
- **loops sem limite**;
- um `switch` sem `default:`, que aceita métodos desconhecidos em silêncio;
- um `#pragma version` ausente ou diferente e um `#pragma optimizationLevel` ausente;
- um **handler `catch`** ausente: depois de uma falha fatal, o contrato continuaria
  morto, com o saldo preso nele;
- parâmetros de implantação que o código de nível superior sobrescreve antes de `main`
  rodar.

Cada aviso vem com uma dica, muitas vezes com o código exato a adicionar. Passe o mouse
sobre o marcador para lê-la.

## Dimensionar o valor de ativação {#size-the-activation-amount}

Toda transação enviada a um contrato precisa levar pelo menos o
`#program activationAmount` dele; isso paga a execução do código. Se o pior caso custar
mais, a execução para no meio. A análise de gas calcula o caminho mais caro de cada
handler e avisa quando o valor de ativação não o cobre:

> O pior caso custa 0,32 SIGNA (handler `withdraw`), mas activationAmount é 0,25 SIGNA.

A dica sugere um valor (o pior caso arredondado para cima em 0,01 SIGNA). Presume-se que
os loops rodem um número fixo de vezes; um loop que roda mais custa mais. Para o modelo
de custos por trás disso, veja [Conceitos de Signum e AT](/pt-br/start-here/concepts/).

Clique em **Verificar gas** na barra de ferramentas do editor, ou em **Compilar**, para executá-la. O resultado aparece na barra de ferramentas e, se o valor for baixo demais, como aviso na linha `#program activationAmount`. Editar o contrato apaga o resultado; verifique de novo quando terminar.

## Anotações em Markdown {#notes-in-markdown}

Adicione um arquivo Markdown (**Adicionar arquivo → Markdown (.md)**) para anotações, um
README ou instruções para outras pessoas. O editor de Markdown destaca a sintaxe; não
há pré-visualização.
