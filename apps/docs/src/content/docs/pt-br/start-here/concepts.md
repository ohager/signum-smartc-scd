---
title: Conceitos de Signum e AT para desenvolvedores
description: "O modelo AT da Signum para desenvolvedores: ativação, taxas, mensagens, maps e limites."
---

Os contratos inteligentes da Signum são **Automated Transactions (ATs)**, programas
para a máquina virtual CIYAM AT. Se você conhece o Ethereum, muita coisa vai parecer
familiar, e algumas funcionam de um jeito bem diferente. Esta página traz o que você
precisa saber para escrever contratos que funcionam e não desperdiçam SIGNA. Para a
linguagem SmartC em si, consulte o
[repositório do SmartC](https://github.com/deleterium/SmartC).

## Um contrato é uma conta {#a-contract-is-an-account}

Um contrato implantado tem seu próprio ID de conta e saldo. Ele pode receber SIGNA e
tokens, enviá-los e guardar estado. Ninguém tem a frase secreta dele: só o código
movimenta os fundos. Depois de implantado, o código não pode ser alterado. Uma nova
versão significa um novo contrato.

## Contratos rodam em transações, bloco a bloco {#contracts-run-on-transactions-block-by-block}

Um contrato não faz nada por conta própria. Ele roda quando chegam transações
destinadas a ele, no bloco seguinte (na Signum sai um bloco aproximadamente a cada
quatro minutos). Nesse momento, várias transações podem estar esperando, então o
contrato as trata em um loop:

```c
while ((currentTx.txId = getNextTx()) != 0) {
    // read sender, amount and message of this transaction, then act on it
}
```

**Esvazie sempre a fila inteira.** Uma transação que você pula continua lá na próxima
execução, muitas vezes diante de um estado diferente.

No Studio: o [simulador](/pt-br/guides/simulating/) torna os blocos explícitos; você
forja cada um com **⛏ Próximo bloco**.

## Valor de ativação e taxas {#activation-amount-and-fees}

Executar um contrato custa SIGNA, cobradas por **passo**:

- uma instrução AT comum custa 1 passo, e a chamada a uma função de API embutida
  (`getNextTx`, `getSender`, `sendAmount`, acesso a maps, …) custa 10 passos;
- um passo custa 0,001 SIGNA;
- uma execução pode usar no máximo 100 000 passos.

Quem paga? Toda transação enviada ao contrato precisa levar pelo menos o **valor de
ativação** dele (`#program activationAmount`). Isso cobre a execução; o restante do
valor é o que o remetente realmente envia. `getAmount(txId)` retorna o valor acima do
valor de ativação.

Se uma execução precisa de mais do que o contrato pode pagar, ela para no meio e
continua quando chegam mais SIGNA (o contrato fica **congelado**). Por isso,
dimensione o valor de ativação para o **pior caso** de uma única transação. A
[análise de gas](/pt-br/guides/writing-code/#size-the-activation-amount) do Studio faz
isso por você, e as chamadas de API são a principal alavanca para deixar os contratos
mais baratos.

## Mensagens e códigos de método {#messages-and-method-codes}

Não existem chamadas de função vindas de fora. Uma transação carrega uma **mensagem**, e
o contrato decide o que ela significa. Uma página de mensagem tem 32 bytes, lidos como
quatro números de 64 bits:

```c
readMessage(currentTx.txId, 0, currentTx.message);   // page 0 → message[0..3]
switch (currentTx.message[0]) {                       // the method code
    case METHOD_DEPOSIT:  deposit(currentTx.message[1]); break;
    case METHOD_WITHDRAW: withdraw(); break;
    default:              /* refund or ignore unknown methods */ break;
}
```

Por convenção, o primeiro número é o **código de método** e os demais são argumentos.
Mensagens mais longas ocupam várias páginas (`readMessage(txId, 1, buffer)` e assim por
diante).

No Studio: os testes enviam mensagens com `asHexMessage([method, arg])`, os cenários
com `messageHex`; veja [Testes](/pt-br/guides/testing/) e
[Simulação](/pt-br/guides/simulating/#write-a-scenario).

## Estado: variáveis e maps {#state-variables-and-maps}

Um contrato tem dois tipos de estado:

- **Variáveis**: slots de memória fixos (a pilha de dados), declarados como `long`
  (inteiro de 64 bits) ou `fixed` (ponto fixo de 64 bits com 8 casas decimais, prático
  para valores em SIGNA).
- **Maps**: armazenamento chave/chave/valor. `setMapValue(key1, key2, value)` e
  `getMapValue(key1, key2)` gravam e leem valores de 64 bits; qualquer pessoa pode ler
  os maps de um contrato de fora, e outros contratos também. Os maps combinam com dados
  por conta, como saldos: `key1` nomeia o tipo de entrada e `key2` é o ID da conta.

No Studio: o simulador mostra as variáveis; o inspetor mostra as variáveis e os maps
dos contratos implantados.

## Quem enviou? As permissões são com você {#who-sent-it-permissions-are-your-job}

Toda transação informa o remetente (`getSender`). Não existe controle de acesso
embutido: se só o dono pode sacar, compare você mesmo o remetente com o dono. O linter
do Studio avisa sobre handlers que alteram estado ou enviam fundos sem verificar o
remetente.

## Erros: registre, não lance {#errors-record-dont-throw}

Um contrato não consegue reverter uma transação. Se um pedido for inválido, ignore-o,
reembolse-o ou registre um código de erro (por exemplo, em um map sob o ID da transação)
para o remetente ler. Uma falha que o código não trata, como uma divisão por zero, mata
o contrato para sempre, com o saldo perdido. Uma função `void catch()` roda no lugar e
pode encerrar o contrato com segurança.

## Ciclo de vida {#lifecycle}

| Estado         | Significado                                                                       |
| -------------- | --------------------------------------------------------------------------------- |
| **Finalizado** | `main()` retornou ou `exit` foi executado; a próxima transação inicia `main()` de novo |
| **Parado**     | `sleep` ou `halt` foi executado; a próxima execução continua depois dele (`sleep N` espera N blocos) |
| **Congelado**  | Saldo insuficiente para continuar; retoma quando recebe fundos                    |
| **Morto**      | Uma falha não tratada; o contrato nunca mais roda                                 |

## Limites {#limits}

- **Tamanho:** no máximo 10240 bytes (10 KiB) de código compilado. Acima de 8 KiB, a
  XT Wallet não consegue assinar a implantação; veja
  [Contratos grandes](/pt-br/guides/deploying/#large-contracts).
- **Tipos:** apenas `long` e `fixed`. Sem ponto flutuante, sem heap, sem strings além
  de empacotar até 8 caracteres em um número.
- **Sem mundo exterior:** um contrato enxerga apenas a blockchain: transações, blocos,
  contas e outros contratos. Dados de outras fontes precisam chegar por transações.
- **Sem aleatoriedade verdadeira:** a função de aleatoriedade é previsível para um
  atacante determinado; não baseie resultados de valor nela.
- **Uma execução é limitada** pelos seus fundos e pelo teto de passos, então evite
  loops que crescem com o número de usuários.

## Vindo do Solidity {#coming-from-solidity}

| Ethereum / Solidity                | Signum / SmartC                                                           |
| ---------------------------------- | ------------------------------------------------------------------------- |
| Chamar uma função com argumentos   | Enviar uma transação com uma mensagem: código de método + até 3 números por página |
| Gas pago por quem chama, a cada chamada | Valor de ativação levado por cada transação                          |
| Roda no mesmo bloco                | Roda no próximo bloco, para todas as transações em espera                 |
| `require` / `revert`               | Sem reversão: ignorar, reembolsar ou registrar um erro                    |
| `mapping(address => uint)`         | `setMapValue(KEY, sender, value)`                                         |
| `msg.sender`, `msg.value`          | `getSender(txId)`, `getAmount(txId)`                                      |
| Proxies atualizáveis               | Sem atualizações: implante um novo contrato                               |

## Próximos passos {#next}

- [Seu primeiro contrato em 15 minutos](/pt-br/quick-start/)
- [Escrevendo código](/pt-br/guides/writing-code/) e [Testes](/pt-br/guides/testing/)
- [Documentação da Signum](https://docs.signum.network/signum) sobre a rede em si
