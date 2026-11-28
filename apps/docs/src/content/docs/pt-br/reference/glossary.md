---
title: Glossário
description: Os termos usados no SmartC Studio e nesta documentação.
---

**Conta** — Uma identidade na blockchain com um ID (`S-…`, na Testnet `TS-…`) e um
saldo. Controlada por uma frase secreta ou, no caso de um contrato, pelo seu código.

**Valor de ativação** — O mínimo que uma transação precisa levar para fazer um contrato
rodar. Ele paga a execução do código. Definido com `#program activationAmount`.

**AT (Automated Transaction)** — O nome que a Signum dá a um contrato inteligente e à
máquina virtual (CIYAM AT) que o executa.

**Assembly** — A forma compilada de um contrato, em instruções AT. O arquivo `.asm`.

**Bloco** — Um lote de transações adicionado à cadeia, aproximadamente a cada quatro
minutos na Signum. No simulador, os blocos só existem quando você os forja.

**Ponto de interrupção** — Uma linha em que o simulador para para que você veja o estado
do contrato.

**Hash do código** — Uma impressão digital do código compilado de um contrato. Contratos
com o mesmo código têm o mesmo hash do código.

**Compilar** — Transformar o código-fonte SmartC em assembly.

**Contrato** — Veja *contrato inteligente*.

**Criador** — A conta que implantou um contrato.

**Pilha de dados** — A memória de um contrato: suas variáveis, slot a slot.

**Implantar** — Publicar um contrato na blockchain.

**Parâmetro de implantação** — Um valor gravado na memória de um contrato quando ele é
implantado, como um dono. Marcado no Label Map.

**Taxa** — O que uma transação custa ao remetente, paga à rede.

**Forjar** — Produzir um bloco. No simulador: **⛏ Próximo bloco**.

**Gas** — Nome informal do custo de executar um contrato, contado em passos.

**Inspetor** — A parte do Studio que mostra o estado ao vivo dos contratos implantados.

**Label Map** — Um arquivo `.labels.json` que dá nomes aos slots de memória e às chaves
de map de um contrato e lhes atribui formatos.

**Ledger** — O registro de contas, saldos e transações; no simulador, o simulado.

**Lint** — Verificações automáticas de pontos fracos conhecidos em código que compila.

**Mainnet** — A rede Signum onde as SIGNA têm valor real.

**Map** — O armazenamento chave/chave/valor de um contrato, legível de fora.

**Mensagem** — Dados anexados a uma transação. Para contratos, geralmente um código de
método e argumentos.

**Código de método** — O número no início de uma mensagem que diz ao contrato o que
fazer.

**Frase secreta** — As palavras secretas que controlam uma conta.

**Planck** — A menor unidade da SIGNA: 1 SIGNA = 100 000 000 planck.

**Rodada** — Uma execução de um contrato, do despertar até terminar ou parar. Também: um
lote de trabalho do assistente de IA.

**Cenário** — Uma lista de transações para o simulador (`.scenario.json`).

**SIGNA** — A moeda da Signum.

**Signum** — A blockchain em que os contratos SmartC rodam.

**Simulador** — A parte do Studio que executa um contrato em uma cadeia de mentira.

**Contrato inteligente** — Um programa que vive na blockchain, em uma conta própria, e
roda quando transações chegam a ele.

**SmartC** — A linguagem parecida com C em que os contratos Signum são escritos.

**Passo** — A unidade de custo de execução: 1 por instrução, 10 por chamada de API.

**Testbed** — A biblioteca que os testes usam para executar um contrato em uma cadeia
simulada (`signum-smartc-testbed`).

**Testnet** — Uma rede Signum para experimentar; suas SIGNA são gratuitas e não valem
nada.

**Transação** — Uma transferência de SIGNA, tokens ou uma mensagem de uma conta para
outra.

**Carteira** — Software que guarda sua frase secreta e assina transações. O Studio
funciona com a XT Wallet.

**Lista de observação** — Um arquivo `.inspect.json` que lista contratos implantados
para o inspetor.
