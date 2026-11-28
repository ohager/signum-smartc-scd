---
title: Implantação
description: Implante seu contrato na Testnet ou na Mainnet e acompanhe-o entrar no ar.
---

## Para que serve {#what-this-is-for}

Publicar seu contrato na blockchain Signum para que contas reais possam usá-lo,
primeiro na Testnet, para experimentar de graça, e depois na Mainnet.

## Como funciona {#how-it-works}

- **Implantar é uma transação.** Sua carteira assina uma transação que carrega o
  contrato compilado. Depois de incluída em um bloco, o contrato existe na blockchain
  com seu próprio ID de conta.
- **Um contrato implantado não pode ser alterado nem excluído.** Para corrigir um bug,
  você implanta um novo contrato. Teste a fundo antes e experimente sempre na Testnet.
- **Tem uma taxa.** A taxa depende do tamanho do contrato. A página de implantação
  mostra o mínimo.
- **Sua carteira assina; o Studio nunca vê suas chaves.** O Studio prepara a transação
  e a extensão de navegador XT Wallet pede que você a confirme.

## Conectar uma carteira {#connect-a-wallet}

Clique em **Conectar carteira**, no canto inferior esquerdo da barra lateral, e escolha
**Conectar à Testnet** ou **Conectar à Mainnet**. A XT Wallet precisa estar configurada
com um nó da mesma rede; se não estiver, o Studio informa qual rede esperava. Depois de
conectado, a barra lateral mostra sua conta e seu saldo.

## Implantar {#deploy}

Abra a página de implantação com **Implantar** no fluxo de trabalho (ou **Implantar** no
editor `.asm`). Ela compila o contrato e mostra:

1. **Resumo do contrato**: o tamanho do código e a **taxa mínima** para implantar.
2. **Implantar por referência** (veja abaixo): escolha **Implantação completa** para um
   novo contrato.
3. **Parâmetros**, se o contrato tiver algum (veja abaixo).
4. **Configurações de implantação**:
   - **Valor de ativação (SIGNA)**: vem de `#program activationAmount`.
   - **Taxa da transação (SIGNA)**: no mínimo o valor mínimo mostrado.
   - **Prazo (minutos)**: quanto tempo a rede pode levar para incluir a transação, no
     máximo 1440.

Clique em **Implantar contrato**. O Studio passa por **Preparando a transação**,
**Confirmação na carteira** (confirme na XT Wallet), **Transmitindo** e **Implantado**. A
mensagem de sucesso mostra o ID da transação, um link para o explorador e
**Inspecionar**, que abre o novo contrato no
[inspetor](/pt-br/guides/simulating/#inspect-a-deployed-contract).

O contrato entra no ar quando sua transação está em um bloco, normalmente em poucos
minutos. A etapa **Implantar** do fluxo de trabalho mostra quantas implantações deste
código existem na rede e quantas são suas.

## Parâmetros {#parameters}

Alguns contratos recebem valores na implantação: um dono, uma taxa, o ID de outro
contrato. Eles são gravados na pilha de dados do contrato quando ele é implantado, de
modo que o mesmo código pode ser implantado muitas vezes com configurações diferentes.

Para transformar uma variável em parâmetro de implantação, marque o slot dela como
parâmetro no **Label Map** do contrato (`param: true`). A página de implantação então
mostra um campo para cada um, no formato que o Label Map define (um número, um
endereço, um texto curto de até 8 bytes e assim por diante), com uma pré-visualização
da pilha de dados resultante.

:::caution
O código de nível superior de um contrato roda na primeira ativação e pode sobrescrever
um parâmetro. O Studio avisa quando isso acontece ("Sobrescrito pela linha … na
primeira ativação") e pede que você confirme.
:::

## Implantar por referência {#deploy-by-reference}

Quando o código de um contrato já está na blockchain, mais instâncias do mesmo código
podem ser implantadas **por referência**: só os dados são enviados, então é muito mais
barato. O Studio procura implantações existentes exatamente deste código (conecte a XT
Wallet para que ele possa consultar o nó) e as lista como candidatas. Escolha **Por
referência** e selecione a original. O valor de ativação e as páginas de memória vêm da
original.

## Contratos grandes {#large-contracts}

- Até **8 KiB**, um contrato é implantado pela XT Wallet, como descrito acima.
- Entre **8 e 10 KiB**, a XT Wallet não consegue assiná-lo. O Studio então oferece uma
  **Implantação de contrato grande**, que assina com a frase secreta da sua conta.
- Acima de **10 KiB** (10240 bytes), um contrato não pode ser implantado de jeito
  nenhum. Deixe-o menor.

### Para onde vai sua frase secreta {#where-your-passphrase-goes}

O Studio roda inteiramente no seu navegador. Para um contrato grande, ele envia sua
frase secreta **do seu navegador diretamente ao nó Signum ao qual sua carteira está
conectada**, que assina e transmite a transação. A frase secreta:

- **nunca chega ao host do Studio.** O host só serve os arquivos do Studio; ele nunca
  vê, recebe nem registra em log sua frase secreta nem qualquer outra coisa que você
  digite;
- não é armazenada em lugar nenhum e é apagada da memória da página depois;
- chega, sim, a esse nó, porque é o nó que faz a assinatura. Use um nó em que você
  confie.

**O caminho mais seguro é o seu próprio nó.** Rode um nó Signum no seu próprio
computador, aponte a XT Wallet para ele (como descrito para o
[Sandbox](/pt-br/guides/sandbox/#connect-xt-wallet-to-the-sandbox), sem marcar "rede
de teste" para a Mainnet) e implante por ele: assim a frase secreta nunca sai da sua
máquina.

:::danger
Digitar uma frase secreta em qualquer página web é um risco. Prefira manter os
contratos abaixo de 8 KiB, implante contratos grandes pelo seu próprio nó e use uma
conta dedicada que guarde apenas o que a implantação precisa.
:::

## Mainnet {#mainnet}

A Mainnet usa SIGNA de verdade. Antes de implantar lá:

- todos os testes passam e o linter não mostra avisos;
- você executou o contrato com os cenários dele no simulador;
- você o implantou na **Testnet** e o usou lá do jeito que os usuários reais vão usar;
- o valor de ativação cobre o pior caso
  ([Escrevendo código](/pt-br/guides/writing-code/#size-the-activation-amount)).
