---
title: Privacidade
description: "O SmartC Studio e esta documentação não coletam nada sobre você: sem contas, sem análise de uso, sem cookies, sem rastreamento."
---

**Resumindo: não coletamos nada.** O SmartC Studio e esta documentação não têm contas
de usuário, análise de uso, rastreamento, publicidade nem cookies. Seus projetos ficam
no seu navegador. Esta página explica em detalhes o que acontece com seus dados, para
que você mesmo possa conferir.

_Última alteração: 28 de novembro de 2026._

## O que fica no seu navegador {#what-stays-in-your-browser}

O Studio roda inteiramente no seu navegador. Tudo o que você cria ou configura fica ali,
no armazenamento do próprio navegador, e em nenhum outro lugar:

- seus projetos e arquivos (IndexedDB para o conteúdo, localStorage para a lista de arquivos);
- suas configurações: tema de cores, idioma, layout, redes do inspetor (localStorage);
- seu token do GitHub, se você usa a [sincronização com o GitHub](/pt-br/guides/github-sync/) (localStorage).

Nada disso é enviado a nós, porque não existe um "nós" para receber: o Studio não tem
servidor próprio. Limpar os dados do site do Studio no navegador apaga tudo isso,
então exporte ou sincronize os projetos que você quer guardar.

## Com quem seu navegador se comunica, e por quê {#what-your-browser-talks-to-and-why}

O Studio e esta documentação são sites estáticos. Como qualquer site, eles são
entregues por um host, e alguns recursos se comunicam com serviços que você escolhe.
Estes são todos eles:

| Quem | Quando | O que recebe |
|---|---|---|
| **Vercel** (hospeda o Studio e a documentação) | quando você carrega uma página | seu endereço IP e os dados usuais da requisição (navegador, página), como todo servidor web. Não usamos a análise de uso da Vercel e não olhamos nem guardamos esses logs. |
| **Nós Signum** | quando você conecta uma carteira, implanta, inspeciona um contrato ou confere implantações | as requisições correspondentes: o ID da sua conta, IDs de contratos, transações. Qual nó usar é você quem decide: o da sua carteira, um nó público padrão (`europe.signum.network`, `europe3.testnet.signum.network`), o seu próprio ou o [Sandbox](/pt-br/guides/sandbox/) no seu computador. |
| **GitHub** (`api.github.com`) | somente se você usa a sincronização com o GitHub | seu token e o conteúdo do repositório que você envia ou baixa. |
| **O relay do assistente de IA** | somente se você conecta o [assistente de IA](/pt-br/guides/ai-assistant/) | ele roda no seu próprio computador (`127.0.0.1`); o que ele repassa depende da ferramenta de IA que você conecta a ele. |

As fontes vêm junto com o Studio e a documentação, então nenhum serviço de fontes vê
sua visita. Links para outros sites (o explorador de blocos, o GitHub, a documentação
da Signum) só levam você até lá quando você clica neles.

## Sua carteira e frases secretas {#your-wallet-and-passphrases}

Sua carteira (XT Wallet) guarda suas chaves; o Studio nunca as vê. Ele prepara as
transações e a carteira pede que você confirme.

A única exceção é a implantação de um contrato grande (8 a 10 KiB), que a XT Wallet não
consegue assinar. Nesse caso, o Studio envia a frase secreta que você digita do seu
navegador diretamente ao nó Signum ao qual sua carteira está conectada, que assina a
transação. Ela **nunca** chega ao host do Studio, não é armazenada e não é registrada
em log pelo Studio. Veja [Para onde vai sua frase secreta](/pt-br/guides/deploying/#where-your-passphrase-goes).

## Os contratos inteligentes que você implanta {#the-smart-contracts-you-deploy}

Uma blockchain é pública por natureza. Tudo o que você implanta na Signum, e toda
transação que você envia, fica visível para todos, para sempre, e não pode ser apagado.
Essa é a natureza da rede, não algo que o Studio possa mudar.

## Dúvidas {#questions}

Pergunte nas [issues do GitHub](https://github.com/ohager/signum-smartc-scd/issues) do
projeto. Se esta política mudar, a mudança fica visível no histórico público do
projeto e a data acima é atualizada.
