---
title: Perguntas frequentes e solução de problemas
description: Respostas para perguntas e problemas comuns.
---

## Projetos e dados {#projects-and-data}

### Onde meus projetos ficam guardados? {#where-are-my-projects-stored}

Neste navegador, neste computador. Nada é enviado a menos que você vincule um projeto ao
GitHub ou implante um contrato. Outro navegador, outro computador ou uma janela privada
não verão seus projetos. Veja [Projetos e arquivos](/pt-br/guides/projects-and-files/).

### Como faço backup de um projeto? {#how-do-i-back-up-a-project}

Use **Baixar (zip)** na pasta do projeto ou mantenha o projeto sincronizado com o
[GitHub](/pt-br/guides/github-sync/). Para restaurar, use **Importar** na página inicial
e escolha o ZIP.

### Meus projetos sumiram. {#my-projects-are-gone}

Limpar os dados do site no navegador (cookies e dados de sites, ou "limpar dados de
navegação" de todo o período) os apaga, e uma janela privada também, depois de fechada.
Se você tem um ZIP ou um vínculo com o GitHub, importe-os de novo. Faça backup com
regularidade: o Studio está em alpha.

## Escrita e compilação {#writing-and-compiling}

### O botão Compilar está esmaecido. {#compile-is-greyed-out}

O contrato tem um erro de compilação. A barra de ferramentas do editor mostra a
mensagem, e a linha está marcada em vermelho. Corrija-o e o botão volta.

### O compilador aceita meu código, mas há avisos amarelos. {#the-compiler-accepts-my-code-but-there-are-yellow-warnings}

São avisos de lint: código que funciona, mas tem um ponto fraco conhecido. Passe o mouse
sobre o marcador para ver o motivo e uma sugestão de correção. Veja
[Escrevendo código](/pt-br/guides/writing-code/#fix-lint-warnings).

### Qual deve ser o valor de ativação? {#what-should-the-activation-amount-be}

No mínimo o custo da transação individual mais cara. A análise de gas avisa quando ele
está baixo demais e sugere um valor. Veja
[Dimensionar o valor de ativação](/pt-br/guides/writing-code/#size-the-activation-amount).

## Testes e simulação {#testing-and-simulating}

### Meu teste falha com valores que eu não esperava. {#my-test-fails-with-values-i-dont-expect}

Olhe os valores mostrados no fim de cada linha depois da execução e clique neles para
inspecioná-los. Uma causa comum: o valor da transação não inclui o valor de ativação,
então o contrato nunca roda para ela. Os valores são em planck
(`1_0000_0000n` = 1 SIGNA).

### O simulador diz que a rodada acabou, mas nada mais acontece. {#the-simulator-says-the-round-is-over-but-nothing-more-happens}

O contrato tratou o bloco atual. Clique em **⛏ Próximo bloco** para forjar o próximo e
depois em **▶ Iniciar**. As transações só chegam com o bloco para o qual foram
agendadas.

### O contrato ainda não enviou o pagamento. {#the-contract-hasnt-sent-its-payment-yet}

Os pagamentos que um contrato envia chegam com o próximo bloco, tanto no simulador
quanto na blockchain.

## Implantação {#deploying}

### Devo implantar na Testnet ou na Mainnet? {#should-i-deploy-to-testnet-or-mainnet}

Primeiro na Testnet, sempre. As SIGNA da Testnet são gratuitas, e um contrato implantado
não pode ser alterado. Passe para a Mainnet quando o contrato tiver sido testado e usado
na Testnet.

### O Studio diz que esperava outra rede. {#the-studio-says-it-expected-another-network}

A XT Wallet está conectada a um nó de uma rede diferente da que você escolheu. Troque o
nó na XT Wallet ou conecte-se à outra rede no Studio.

### Meu contrato não é encontrado logo depois de implantar. {#my-contract-isnt-found-right-after-deploying}

Ele passa a existir quando sua transação está em um bloco, normalmente em poucos
minutos. O inspetor também avisa isso, e **Tentar novamente** verifica de novo.

### Meu contrato é grande demais para implantar. {#my-contract-is-too-large-to-deploy}

Acima de 10 KiB, um contrato não pode ser implantado; deixe-o menor. Entre 8 e 10 KiB, a
XT Wallet não consegue assiná-lo e o Studio precisa da sua frase secreta. Veja
[Contratos grandes](/pt-br/guides/deploying/#large-contracts).

## Assistente de IA {#ai-assistant}

### O assistente não conecta. {#the-assistant-wont-connect}

Confira se seu agente está rodando, se a porta na caixa de diálogo Conectar é a mesma do
relay e se apenas uma aba do Studio está conectada. A
[seção de solução de problemas](/pt-br/guides/ai-assistant/#troubleshooting) do guia do
assistente cobre as mensagens de erro.

## Ainda com problemas? {#still-stuck}

Relate um problema ou pergunte no
[GitHub](https://github.com/ohager/signum-smartc-scd/issues).
