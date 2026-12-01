---
title: Seu primeiro contrato em 15 minutos
description: Escreva, teste, simule e implante um contrato na Testnet com o SmartC Studio.
---

Neste início rápido, você leva um contrato pequeno e já pronto, o **Tip Jar**, pelas
quatro etapas que todo contrato percorre no SmartC Studio: **escrever**, **testar**,
**simular** e **implantar**. Você não precisa escrever nenhum código; o objetivo é
ver como as peças se encaixam.

## O que você vai criar {#what-youll-build}

O Tip Jar é um contrato para o qual qualquer pessoa pode enviar SIGNA como gorjeta.
Ele lembra quanto cada remetente deu de gorjeta e quanto entrou no total. A conta que
o implantou, o **criador**, pode recolher as gorjetas enviando uma mensagem a ele.

## O que você precisa {#what-you-need}

- Um navegador de computador. O SmartC Studio roda inteiramente no navegador; não há
  nada para instalar, e seus projetos ficam salvos neste navegador.
- **Somente para a última etapa (Implantar):** a extensão de navegador XT Wallet com
  uma conta na **Testnet** e algumas SIGNA de teste. As SIGNA da Testnet são gratuitas
  e não valem nada, então você não pode perder dinheiro de verdade ali. A
  [documentação da Signum](https://docs.signum.network/signum) explica como configurar
  uma carteira e uma conta.

Você pode fazer as três primeiras etapas sem nenhuma carteira.

## Escrever {#write}

1. Abra o [SmartC Studio](https://smartc-studio.signum-network.dev).
2. Clique em **Novo projeto**. Em **Tipo de projeto**, escolha **Começar com um
   exemplo (Tip Jar)**, dê ao projeto um nome com pelo menos 4 caracteres e clique em
   **Criar**.

   O Studio cria quatro arquivos e abre o contrato, `tip-jar.smart.c`:

   | Arquivo                 | O que é                                  |
   | ----------------------- | ---------------------------------------- |
   | `tip-jar.smart.c`       | O contrato, escrito em SmartC            |
   | `tip-jar.test.ts`       | Testes unitários do contrato             |
   | `tip-jar.scenario.json` | Uma lista de transações para o simulador |
   | `README.md`             | Uma breve descrição do projeto           |

3. Leia o contrato. Os comentários explicam cada parte. Três ideias são as mais
   importantes.

   **Toda transação executa o contrato.** O contrato pede um valor de ativação de
   0,25 SIGNA. Cada transação enviada a ele precisa levar pelo menos esse valor, que
   paga a execução do código. O que vier além disso é a gorjeta:

   ```c
   #program activationAmount 0_2500_0000
   ```

   **O contrato trata suas transações uma por uma.** `main()` repete o loop até não
   restar nenhuma transação. Uma transação com valor é registrada como gorjeta; uma
   cuja mensagem começa com `1` (`WITHDRAW`) é um pedido de pagamento:

   ```c
   while ((currentTx.txId = getNextTx()) != 0) {
       currentTx.sender = getSender(currentTx.txId);
       currentTx.amount = getAmount(currentTx.txId);
       readMessage(currentTx.txId, 0, currentTx.message);

       if (currentTx.amount > 0) {
           recordTip();
       }
       if (currentTx.message[0] == WITHDRAW) {
           withdraw();
       }
   }
   ```

   **Só o criador recebe.** `withdraw()` ignora qualquer outra pessoa. Um contrato
   não lança erros; ele simplesmente não faz nada:

   ```c
   if (currentTx.sender != creator) {
       return;
   }
   ```

4. Passe o mouse sobre uma função embutida, como `getNextTx`, para ler sua
   documentação. Erros e avisos são marcados no editor enquanto você digita; o Tip Jar
   não tem nenhum.
5. Clique em **Compilar** (ou pressione <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>,
   no Mac <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>). O Studio confirma com "Contrato
   inteligente compilado com sucesso — arquivo assembly criado!" e grava `tip-jar.asm`
   ao lado do contrato. Esse é o código que vai rodar na blockchain.

No canto superior direito você verá o fluxo de trabalho: **Escrever ✓ compila**, depois
**Testar**, **Simular** e **Implantar**. Ele mostra em que ponto seu projeto está, e
você pode clicar em cada etapa para ir até ela.

## Testar {#test}

Os testes verificam se o contrato faz o que deve, em uma fração de segundo e sem
blockchain.

1. Clique em **Testar** no fluxo de trabalho. A página **Testes** abre e executa os
   testes do projeto. Os três testes passam:
   - _records each tip per sender and in total_
   - _pays the unpaid tips to the creator on withdraw_
   - _ignores a withdraw from anyone but the creator_

   O fluxo de trabalho agora mostra **Testar ✓ 3 passaram**.

2. Clique em `tip-jar.test.ts` para abri-lo.

3. Veja o primeiro teste. Ele envia transações a um contrato recém-implantado e depois
   verifica o resultado:

   ```ts
   it("records each tip per sender and in total", () => {
     const testbed = run([tip(1, ALICE, 2n), tip(2, BOB, 1n), tip(3, ALICE, 5n)]);

     expect(testbed.getContractMapValue(TIPS_BY_SENDER, ALICE)).toBe(7n * SIGNA);
     expect(testbed.getContractMapValue(TIPS_BY_SENDER, BOB)).toBe(1n * SIGNA);
     expect(testbed.getContractMemoryValue("totalTips")).toBe(8n * SIGNA);
   });
   ```

   Alice dá 2 e depois 5 SIGNA de gorjeta, Bob dá 1: o total de Alice é 7, o pote tem 8.

4. **Tente quebrá-lo.** Troque `7n * SIGNA` por `6n * SIGNA` e clique em **Executar**
   de novo. O teste falha e mostra o valor que o contrato realmente guarda. Volte ao
   original.

:::tip
Depois de uma execução, o Studio mostra os valores do contrato ao lado do código do
teste ("mostrando valores de: …"). Muitas vezes é a forma mais rápida de ver o que deu
errado.
:::

## Simular {#simulate}

O simulador executa o contrato em uma blockchain de mentira, bloco a bloco, para você
acompanhar o funcionamento.

1. Clique em **Simular** no fluxo de trabalho. O cenário `tip-jar.scenario.json` já
   está selecionado. Ele contém quatro transações: Alice (conta 1001) dá 2 SIGNA de
   gorjeta no bloco 1, Bob (1002) dá 1 SIGNA no bloco 2, Alice dá 5 SIGNA no bloco 3 e,
   no bloco 4, o criador (555) envia a mensagem de saque.
2. Clique em **▶ Iniciar**. O contrato trata as transações do bloco 1 até a rodada
   terminar; o status mostra **finalizado**.
3. Abra **Estado do contrato → Variáveis** à direita. `totalTips` e `unpaidTips` agora
   mostram a primeira gorjeta de Alice: `200000000`, ou seja, 2 SIGNA em planck, a menor
   unidade (1 SIGNA = 1_0000_0000).
4. Clique em **⛏ Próximo bloco** para forjar o bloco 2 e depois em **▶ Iniciar** para
   executá-lo. Faça o mesmo com os blocos 3 e 4 e acompanhe as variáveis após cada
   bloco.
5. Confira o resultado: `totalTips` é `800000000` (8 SIGNA) e `unpaidTips` é `0`,
   porque o criador recolheu as gorjetas no bloco 4.
   A aba **Mapas** mostra o mapa `TIPS_BY_SENDER` (`key1 1`): Alice (1001) deu
   `700000000` no total, Bob (1002) `100000000`.
6. Clique em **⛏ Próximo bloco** mais uma vez e abra **Estado do ledger**: o pagamento
   que o contrato enviou chega com este bloco. A conta do criador (555) começou com
   100 SIGNA, pagou 0,25 SIGNA pelo pedido de saque e recebeu as 8 SIGNA em gorjetas;
   agora tem 107,75 SIGNA (`10775000000` planck).

Para pausar em uma linha específica, clique no número dela para definir um ponto de
interrupção e use **Passo** para percorrer o código uma linha por vez. **⟳ Redefinir**
recomeça do zero.

## Implantar {#deploy}

Implantar publica o contrato na blockchain Signum. **Um contrato implantado não pode
ser alterado**, então implante sempre primeiro na Testnet.

1. Clique em **Conectar carteira**, no canto inferior esquerdo, e escolha **Conectar à
   Testnet**. Confirme a conexão na XT Wallet, que deve estar configurada com um nó da
   Testnet.
2. Clique em **Implantar** no fluxo de trabalho. A página de implantação mostra um
   **Resumo do contrato**: o tamanho do código e a taxa mínima para implantar.
3. Em **Configurações de implantação**, deixe os valores como estão: o valor de
   ativação vem do contrato (0,25 SIGNA) e a taxa da transação é o mínimo necessário.
4. Clique em **Implantar contrato** e confirme a transação na XT Wallet.
5. O Studio informa **Implantação concluída!** com o ID da transação. A seta ao lado
   abre a transação no explorador da Testnet; **Inspecionar** abre o contrato no
   inspetor do Studio. O contrato entra no ar assim que a transação é incluída em um
   bloco, normalmente em poucos minutos.

Para experimentá-lo, envie uma gorjeta ao seu contrato pela XT Wallet: qualquer valor
acima de 0,25 SIGNA.

:::caution
A Mainnet usa SIGNA de verdade. Implante lá só depois de testar o contrato a fundo,
inclusive na Testnet.
:::

## Resultado {#result}

Você levou um contrato por todas as quatro etapas: leu e compilou, comprovou o
comportamento dele com testes, o viu rodar bloco a bloco no simulador e o implantou na
Testnet.

## Próximos passos {#next}

- [Conceitos de Signum e AT para desenvolvedores](/pt-br/start-here/concepts/): o que
  ativação, taxas, mensagens e maps realmente são.
- [Escrevendo código](/pt-br/guides/writing-code/): o editor, a compilação, o lint e a
  análise de gas.
- [Testes](/pt-br/guides/testing/): como escrever seus próprios testes.
- [Simulação e depuração](/pt-br/guides/simulating/): cenários, pontos de interrupção e
  o inspetor.
- [Implantação](/pt-br/guides/deploying/): parâmetros, implantação por referência e
  contratos grandes.
