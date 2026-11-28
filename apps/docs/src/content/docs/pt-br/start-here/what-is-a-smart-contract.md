---
title: O que é um contrato inteligente?
description: Contas, transações, SIGNA e contratos inteligentes, explicados do zero.
---

Esta página explica as poucas ideias de que você precisa antes de criar um contrato.
Não é preciso saber programar nem conhecer blockchain.

## Um registro compartilhado que ninguém controla {#a-shared-record-that-nobody-owns}

A **Signum** é uma blockchain: um registro de quem possui o quê e de quem enviou o quê
a quem, mantido por muitos computadores ao redor do mundo ao mesmo tempo. Nenhuma
empresa a administra, e ninguém consegue alterar discretamente o que foi gravado nela.

O registro cresce em **blocos**. Mais ou menos a cada quatro minutos, um novo bloco é
adicionado, reunindo tudo o que aconteceu desde o anterior.

## Contas e SIGNA {#accounts-and-signa}

Para participar, você precisa de uma **conta**. Uma conta tem um ID (um endereço como
`S-…`) e um saldo em **SIGNA**, a moeda da Signum. Você controla sua conta com uma
**frase secreta**, um conjunto de palavras secretas. Quem conhece a frase secreta
controla a conta, por isso ela nunca deve ser digitada em um site nem enviada em um chat.

Uma **carteira** guarda sua frase secreta e assina em seu nome. O SmartC Studio funciona
com a **XT Wallet**, uma extensão de navegador.

## Transações {#transactions}

Quando você envia SIGNA a alguém, cria uma **transação**: de você, para essa pessoa,
neste valor. Uma transação também pode carregar uma **mensagem**, um pequeno trecho de
texto ou de dados. Toda transação custa uma pequena **taxa**, que vai para a rede.

## Contratos inteligentes {#smart-contracts}

Um **contrato inteligente** é um programa que vive na blockchain, em uma conta própria.
Ele tem um saldo, como qualquer conta, mas ninguém tem a frase secreta dele. Só o
código decide o que ele faz.

Um contrato acorda quando chega uma transação. Ele lê quem a enviou, quanto e o que a
mensagem diz, faz o que o código manda (lembrar de algo, enviar SIGNA a algum lugar) e
volta a dormir. Executar o código custa um pouco de SIGNA, que cada transação paga com
o seu **valor de ativação**.

Como o código está na blockchain, qualquer pessoa pode conferir o que um contrato vai
fazer, e ninguém pode alterá-lo depois, nem mesmo quem o escreveu. É isso que torna os
contratos confiáveis, e é por isso que testar antes de publicar é tão importante.

## Testnet e Mainnet {#testnet-and-mainnet}

A Signum tem duas redes:

- a **Mainnet**, onde as SIGNA têm valor real;
- a **Testnet**, uma cópia para experimentar, onde as SIGNA são gratuitas e não valem nada.

Você vai criar e testar no Studio, implantar na Testnet para experimentar seu contrato
de verdade e só então ir para a Mainnet.

## O que são o SmartC e o SmartC Studio {#what-smartc-and-smartc-studio-are}

Os contratos na Signum são escritos em **SmartC**, uma linguagem de programação parecida
com C. O **SmartC Studio** é o lugar para escrevê-los: ele verifica seu código, executa
testes, simula a blockchain para você ver seu contrato funcionando e o publica quando
você estiver pronto.

## Próximos passos {#next}

Você não precisa de mais teoria para começar. Experimente o
[início rápido](/pt-br/quick-start/): ele percorre um exemplo pronto. Quando quiser
saber por que os contratos funcionam do jeito que funcionam, leia
[Conceitos de Signum e AT](/pt-br/start-here/concepts/).
