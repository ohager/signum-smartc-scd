---
title: Assistente de IA
description: Deixe um agente de programação como o Claude Code trabalhar nos seus projetos, enquanto você acompanha e continua no controle.
---

## Para que serve {#what-this-is-for}

Deixar um agente de programação como o Claude Code ou o Codex escrever, testar e corrigir
seu contrato por você, dentro do SmartC Studio, enquanto você acompanha cada alteração e
pode interrompê-la ou desfazê-la a qualquer momento.

## Como funciona {#how-it-works}

O agente fala MCP com um pequeno relay local, `@smartc-studio/mcp`, e o relay repassa cada chamada de ferramenta para a aba do Studio que você conectou. Você vê o que ele faz, pode assumir o controle a qualquer momento e pode desfazer qualquer rodada do trabalho dele com um clique.

Três ideias sustentam o resto deste guia:

- **Rodadas.** O assistente trabalha em rodadas. Enquanto uma rodada roda, o projeto
  fica bloqueado para você; quando ela termina, o projeto volta para você.
- **Você continua no comando.** Você autoriza a conexão, pode assumir o controle a
  qualquer momento e pode restaurar o projeto ao estado anterior a qualquer rodada.
- **Nunca dinheiro.** O assistente não tem ferramentas para carteiras, frases secretas,
  contas nem implantação. Isso continua sendo seu.

## O que o assistente pode e não pode fazer {#what-the-assistant-can-and-cannot-do}

O assistente pode ler e editar arquivos do projeto, compilar, rodar o lint, analisar o gas e executar testes. Ele só grava nos tipos de arquivo de um projeto (`.smart.c`, `.test.ts`, `.ts`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.md`) e somente dentro do seu espaço de trabalho do Studio.

Ele também pode:

- **Criar, excluir, mover e renomear pastas e arquivos** dentro de um projeto. Ele não pode criar, excluir nem renomear projetos inteiros (pode criar um novo) e não pode mover nada entre projetos. Um projeto mantém um contrato: uma renomeação que adicionaria um segundo `.smart.c` é recusada.
- **Escrever e executar cenários.** Arquivos de cenário que o simulador não consegue ler são recusados quando o assistente os grava. `run_scenario` executa um cenário no contrato do projeto em segundo plano, no mesmo simulador do depurador, e informa por bloco o estado do contrato, o saldo e as transações emitidas, além das variáveis finais e do ledger. Ele nunca mexe na sua sessão de depuração.
- **Sincronizar com o GitHub** em projetos que você vinculou: verificar o status, fazer pull e push. Um pull só é concluído quando não há conflitos; os conflitos são seus para resolver com **Pull** no menu do projeto. Todo push abre uma caixa de diálogo de confirmação com os arquivos alterados e a mensagem de commit, que você pode editar; **Negar** ou fechar a caixa de diálogo interrompe o push. O token do GitHub fica no seu navegador, e o assistente nunca o vê. Veja [Sincronização com o GitHub](/pt-br/guides/github-sync/).

Tudo isso pertence à rodada do assistente: Restaurar desfaz também as alterações de pastas e um pull, inclusive o vínculo com o GitHub, para que o próximo push não reverta o GitHub. Um push não pode ser desfeito por Restaurar; ele já está no GitHub.

Ele nunca pode mexer em carteiras, frases secretas, contas nem redes, e não pode implantar. Essas ferramentas não existem, então não podem ser chamadas, por mais que um agente seja instruído a isso. Restaurar uma rodada é coisa sua, não do agente.

O relay escuta somente em `127.0.0.1`. Somente as origens do próprio Studio podem se conectar a ele; origens localhost apenas quando o relay roda com `--dev`.

## Configuração {#setup}

O jeito mais rápido: abra a caixa de diálogo Conectar no Studio (ícone do assistente, no canto superior direito). Ela mostra estes passos para o Claude Code, o Codex e outros agentes, com os comandos já preenchidos para a sua porta, prontos para copiar.

**Claude Code:** um comando instala o [skill signum-smartc](https://github.com/ohager/signum-smartc-skill) junto com o relay, como um plugin:

```sh
claude plugin install signum-smartc --marketplace ohager/signum-smartc-skill
```

Reinicie o Claude Code. `/plugin` mantém o skill e o relay atualizados. No Claude Code anterior à versão 2.1.275, execute antes `claude plugin marketplace add ohager/signum-smartc-skill` e depois `claude plugin install signum-smartc@signum`. Um relay que você registrou à mão com o comando padrão (`claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp`) continua funcionando; o Claude Code ignora a cópia idêntica do plugin. Um relay registrado à mão com outros argumentos não é idêntico: remova-o primeiro com `claude mcp remove smartc-studio --scope user`, ou o agente verá dois relays. O relay do plugin usa a porta padrão e o Studio hospedado; para qualquer outra coisa, use os passos manuais abaixo (a caixa de diálogo Conectar passa para eles automaticamente).

**Codex, outros agentes, ou uma porta ou origem personalizada:**

1. Registre o relay no seu agente.

   Claude Code:

   ```sh
   claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Codex:

   ```sh
   codex mcp add smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Outros clientes MCP:

   ```json
   { "mcpServers": { "smartc-studio": { "command": "npx", "args": ["-y", "@smartc-studio/mcp"] } } }
   ```

2. Instale o skill signum-smartc. Ele ensina ao agente a linguagem SmartC e o fluxo de testes, e os resultados ficam muito melhores. Um comando o instala no Claude Code, no Codex e nos outros agentes que encontrar:

   ```sh
   npx skills add ohager/signum-smartc-skill -g
   ```

3. Reinicie seu agente para que ele carregue os dois.

**Windows:** no Windows nativo (não no WSL), os agentes não conseguem iniciar o `npx` diretamente como servidor MCP. Envolva-o em `cmd /c`, por exemplo `claude mcp add --scope user smartc-studio -- cmd /c npx -y @smartc-studio/mcp` ou `codex mcp add smartc-studio -- cmd /c npx -y @smartc-studio/mcp`, e `"command": "cmd", "args": ["/c", "npx", "-y", "@smartc-studio/mcp"]` nas configurações em JSON. Se o relay do plugin não iniciar no Windows, desative-o em `/mcp` e registre o relay deste jeito.

Requer Node 20 ou mais recente. Atualize o relay com `npx @smartc-studio/mcp@latest`.

## Conectar e permitir {#connect-and-allow}

1. Inicie seu agente. Ele inicia o relay por conta própria.
2. No Studio, clique no ícone do assistente no canto superior direito e escolha **Conectar assistente**. A porta padrão é `6890`. Um ponto no ícone mostra o estado da conexão: verde quando conectado, pulsando enquanto conecta, vermelho quando algo precisa da sua atenção.
3. O Studio mostra o nome do agente que quer acesso. Clique em **Permitir**.

O Studio e o relay agora permanecem conectados até você clicar em **Desconectar** ou fechar a aba.

### Porta e origens {#port-and-origins}

Use outra porta com `--port <n>` ou `SMARTC_STUDIO_PORT` e informe a mesma porta na caixa de diálogo Conectar. As portas 6876 e 6877 são reservadas. Se você hospeda o Studio por conta própria, permita a origem dele com `--allow-origin <origin>` (repetível):

```toml
[mcp_servers.smartc-studio]
command = "npx"
args = ["-y", "@smartc-studio/mcp", "--allow-origin", "https://studio.example.com"]
```

## Trabalhando com o assistente {#working-with-the-assistant}

### Rodadas e o bloqueio {#rounds-and-the-lock}

Uma **rodada** começa com a primeira chamada de escrita do assistente em um projeto e termina após 60 segundos sem nenhuma chamada que tenha esse projeto como alvo. O Studio salva seus arquivos abertos e cria um ponto de verificação quando uma rodada começa.

Enquanto uma rodada roda, o projeto fica bloqueado: um banner diz "O assistente de IA está trabalhando neste projeto" e os editores ficam somente leitura. Dois projetos geram duas rodadas independentes, e todos os outros projetos continuam livres para edição.

### Assumir o controle {#take-over}

**Assumir o controle** no banner encerra a rodada na hora e libera os editores. A próxima escrita do assistente é recusada, com uma dica para reler os arquivos antes de escrever de novo.

### Modo de acompanhamento {#follow-mode}

O interruptor **Acompanhar** no banner (ativado por padrão) abre, no projeto que você está olhando, os arquivos que o assistente altera, rola até a primeira alteração e a destaca. Se você estiver em outro projeto, o Studio não tira você de lá; em vez disso, um ponto na barra lateral marca o arquivo alterado.

### Marcadores na margem {#gutter-markers}

Depois de uma rodada, o editor marca as linhas em relação ao ponto de verificação criado no início da rodada: linhas novas em verde, alteradas em azul e removidas em vermelho. Clique em um marcador para ver o texto anterior. Os marcadores permanecem até o fim da próxima rodada desse projeto.

### Atividade, Restaurar e Desfazer restauração {#activity-restore-and-undo-restore}

Abra **Atividade** no status da conexão para ver o que o assistente fez, agrupado por rodada, com o resultado de cada chamada (compilação, testes, lint, gas). **Ver alterações** mostra um diff de um arquivo gravado.

**Restaurar para antes desta rodada** devolve o projeto ao estado do início daquela rodada. Os arquivos criados depois são removidos e os excluídos voltam. Restaurar uma rodada mais antiga também descarta as rodadas posteriores do assistente nesse projeto, e o Studio avisa; os arquivos alterados desde a rodada são listados antes de você confirmar. Restaurar cria antes um ponto de verificação, então o aviso oferece **Desfazer restauração**, e a rodada mantém um botão **Desfazer restauração** até você restaurar esse projeto de novo. Desfazer cria seu próprio ponto de verificação, então pode ser refeito. Depois de uma restauração ou de um desfazer, a próxima escrita do assistente falha com `user_took_over`, para que ele releia os arquivos primeiro.

O feed de atividade fica na memória durante a sessão; só os pontos de verificação persistem.

## Diagnósticos do editor sem um agente {#editor-diagnostics-without-an-agent}

O Studio verifica seus arquivos `.smart.c` no editor mesmo quando nenhum assistente está conectado:

- O **lint** sinaliza verificações de remetente ausentes, envios sem verificação de saldo, loops sem limite, um `switch` sem `default:`, `#pragma version` ausente ou diferente, `#pragma optimizationLevel` ausente, handler `catch` ausente, falhas que se repetem por meio de `catch` e parâmetros de implantação sobrescritos antes de `main`.
- A análise de **gas** compara o custo do pior caso com `activationAmount` e sugere um valor que o cubra. Roda quando você clica em **Compilar** ou **Verificar gas**.

O assistente usa as mesmas verificações por meio das ferramentas `lint` e `analyze_gas`.

## Solução de problemas {#troubleshooting}

**Porta ocupada / `another_session_connected`.** Outro relay (por exemplo, de uma segunda sessão de agente) já ocupa a porta, então as chamadas do seu agente falham com `another_session_connected`. Feche a outra sessão ou dê a esta outra porta com `--port` e informe-a na caixa de diálogo Conectar. Um relay ocupado tenta de novo a cada 3 segundos e assume a porta sozinho quando a outra sessão termina.

**Relay ou Studio desatualizado / `protocol_mismatch`.** O relay e o Studio falam versões diferentes do protocolo. Se o Studio disser que o relay está desatualizado, execute `npx @smartc-studio/mcp@latest` e reinicie seu agente. Se ele pedir que você recarregue, recarregue a aba do Studio.

**Pedido de permissão de rede local do navegador (a confirmar).** Uma página em `https://` que se conecta a `ws://127.0.0.1` pode fazer alguns navegadores pedirem permissão para acessar dispositivos da sua rede local. Permita. O comportamento no Chrome, Firefox, Safari e Brave ainda está sendo verificado.

**O Studio não conseguiu alcançar o relay.** Confira se seu agente está rodando, se a porta confere e se a origem do Studio é permitida (`--allow-origin` para um Studio hospedado por você).

**Outra aba assumiu o controle.** Somente uma aba do Studio fica conectada por vez. Abra o menu do assistente (canto superior direito) na aba que você quer, escolha **Conectar assistente** e confirme **Assumir o controle**.
