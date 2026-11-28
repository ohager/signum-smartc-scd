---
title: Signum Sandbox
description: "Rode uma blockchain Signum de verdade no seu próprio computador: implante e chame contratos de graça, com blocos sob demanda."
---

## Para que serve {#what-this-is-for}

O [Signum Sandbox](https://github.com/signum-network/signum-sandbox) é um nó Signum
completo que roda no seu próprio computador, em uma cadeia privada só dele. Nada nela
vale nada, então você pode implantar, chamar e quebrar contratos quantas vezes quiser, e
é você quem decide quando o próximo bloco é criado.

Use-o entre o simulador e a Testnet:

| | Simulador | Sandbox | Testnet |
|---|---|---|---|
| Roda | no Studio | no seu computador | na rede de teste pública |
| Blocos | um clique por bloco | um clique por bloco ou automático | cerca de a cada 4 minutos |
| SIGNA | inventadas no cenário | forjadas por você, quantas precisar | de um faucet |
| É um nó real | não | sim: transações reais, API real | sim |

O simulador é o lugar para percorrer o código passo a passo. O Sandbox é o lugar para
conferir se o contrato se comporta em um nó real, com transações reais, uma carteira
real e o fluxo de implantação real, sem esperar por blocos nem pedir SIGNA a um faucet.

## Como funciona {#how-it-works}

- **Uma rede simulada.** O nó do Sandbox chama sua rede de `Signum-LOCAL-MOCK` e não
  conversa com nenhum outro nó. Sua cadeia vive só no seu computador.
- **Você forja os blocos.** O console do Sandbox tem um botão **Forge** que cria o
  próximo bloco na hora e um interruptor **auto** que continua forjando em um
  intervalo. Cada bloco paga 10.000 SIGNA a quem o forja, e é assim que suas contas
  recebem fundos.
- **O Studio o enxerga como um nó de testnet.** Ele responde em `http://localhost:6876`,
  o endereço que o inspetor do Studio chama de **Testnet local**. Sua carteira se
  conecta a ele como a qualquer outro nó.

## Instalar e iniciar {#install-and-start-it}

No macOS e no Linux:

```bash
curl -fsSL https://github.com/signum-network/signum-sandbox/releases/latest/download/install.sh | sh
```

No Windows, no PowerShell:

```powershell
irm https://github.com/signum-network/signum-sandbox/releases/latest/download/install.ps1 | iex
```

Depois, inicie-o:

```bash
signum-sandbox
```

Ele responde com `Sandbox started successfully — open http://localhost:6876/`. Abra esse
endereço para acessar a interface e o console do próprio Sandbox. Ele traz seu próprio
Java e não precisa de direitos de administrador.

| Comando | O que faz |
|---|---|
| `signum-sandbox` | inicia a cadeia em segundo plano |
| `signum-sandbox stop` | a para |
| `signum-sandbox status` | mostra a versão e o que o nó informa |
| `signum-sandbox reset` | apaga a cadeia e recomeça do zero |
| `signum-sandbox update` | passa para a versão mais recente |

O nó continua rodando quando você fecha o terminal, mas não depois de um logout ou de
uma reinicialização; execute `signum-sandbox` de novo depois de uma delas. O
[README do Sandbox](https://github.com/signum-network/signum-sandbox#readme) tem os
detalhes.

## Criar uma conta com fundos {#make-an-account-with-funds}

1. No console do Sandbox, abra **Accounts** e clique em **Create account**. O Sandbox
   mostra a frase secreta da nova conta.
2. Escolha a conta como forjadora e clique em **Forge**. A recompensa do bloco a deixa
   rica.

:::caution
As frases secretas do Sandbox são guardadas em texto simples no seu navegador, de
propósito: elas não protegem nada. Nunca use uma conta do Sandbox, nem a frase secreta
dela, em nenhum outro lugar, e nunca traga uma frase secreta real para o Sandbox.
:::

## Conectar a XT Wallet ao Sandbox {#connect-xt-wallet-to-the-sandbox}

O Studio implanta pela [XT Wallet](/pt-br/guides/deploying/#connect-a-wallet), então a
XT precisa conhecer o nó do Sandbox:

1. Na XT Wallet, abra **Settings** → **Networks**.
2. Em **Add Network Node**, informe um **Name** (por exemplo `Sandbox`), a **Network
   Node URL** `http://localhost:6876` e marque **It's a test network**.
3. Selecione o novo nó como a rede da XT.
4. Importe a conta do Sandbox na XT com **Import Account** e a frase secreta dela.

Como o nó está marcado como rede de teste, o Studio o trata como Testnet: clique em
**Conectar carteira** → **Conectar à Testnet** no Studio, e a barra lateral mostra a
conta do Sandbox e o saldo dela.

:::tip
Na primeira vez que o Studio acessar `localhost`, seu navegador pode perguntar se o
Studio pode alcançar dispositivos da sua rede local. Permita, ou o Studio não
conseguirá ver o Sandbox.
:::

## Implantar no Sandbox {#deploy-to-the-sandbox}

Implante exatamente como descrito em [Implantação](/pt-br/guides/deploying/#deploy): a
página de implantação usa o nó ao qual sua carteira está conectada, que agora é o
Sandbox.

Depois de **Transmitindo**, a transação de implantação espera por um bloco. No Sandbox,
esse bloco vem quando você o cria: clique em **Forge** no console do Sandbox (ou ative
**auto**). O contrato então aparece na aba **Contracts** do console, e a etapa
**Implantar** do fluxo de trabalho contabiliza a implantação.

## Acompanhar o contrato {#watch-the-contract}

Dois lugares mostram um contrato no Sandbox:

- **O inspetor do Studio.** Clique em **Inspecionar** na mensagem de sucesso da
  implantação ou adicione o contrato a uma lista de observação com a rede **Testnet
  local**. Você obtém o Label Map, então a pilha de dados mostra os nomes das suas
  variáveis. Veja
  [Inspecionar um contrato implantado](/pt-br/guides/simulating/#inspect-a-deployed-contract).
- **A aba Contracts do Sandbox.** Abra um contrato ali para ver sua memória, maps e
  atividade, atualizados a cada bloco.

Um contrato só roda quando uma transação com pelo menos o valor de ativação chega a ele
e somente quando um bloco é forjado. Então, depois de enviar algo a ele, forje um bloco,
depois outro, e olhe de novo.

## Chamar o contrato {#call-the-contract}

A gaveta **Send** do Sandbox pode enviar a um contrato o valor de ativação mais
argumentos, sem escrever nenhum código. Veja
[Chamando contratos](/pt-br/guides/calling-contracts/#from-the-sandbox).

## Recomeçar do zero {#start-over}

`signum-sandbox reset` apaga a cadeia: os saldos das contas, os contratos e as
transações somem, e a próxima inicialização começa com uma cadeia vazia. As frases
secretas das contas continuam no seu navegador e na XT, então forje um bloco para
dar fundos a elas de novo.
