---
title: Sincronização com o GitHub
description: Mantenha um projeto sincronizado com uma pasta de um repositório do GitHub — importe, faça pull, resolva conflitos, faça commit e push.
---

## Para que serve {#what-this-is-for}

Manter um contrato em um repositório do GitHub: compartilhá-lo, fazer backup, trabalhar
nele com outras pessoas ou mantê-lo junto com o resto do seu código, tudo pelo Studio.

## Como funciona {#how-it-works}

O SmartC Studio pode manter um projeto sincronizado com uma pasta de um repositório do GitHub. Você importa um contrato do GitHub, faz pull das alterações de outras pessoas, resolve conflitos e faz commit e push das suas, tudo pelo menu do projeto. Nada roda fora do seu navegador: o Studio conversa diretamente com `api.github.com`.

Um projeto do Studio é vinculado a **uma pasta** de **uma branch**. **Pull** traz o que
mudou no GitHub, **Commit & Push** envia suas alterações para lá. Não há branches nem
pull requests dentro do Studio.

## Um projeto, um contrato {#one-project-one-contract}

Um projeto do Studio é um contrato. Em um repositório, cada contrato vive na sua própria pasta, e essa pasta tem um pequeno arquivo marcador, `.smartc-studio`. O marcador é o que faz de uma pasta um projeto do Studio.

```json
{ "format": 1 }
```

- `format` é a versão do marcador. Se um repositório tiver um formato mais novo do que o seu Studio entende, o Studio diz "Este repositório precisa de uma versão mais recente do Studio." e não mexe nele. Chaves desconhecidas no marcador são mantidas quando o Studio o reescreve.
- Um repositório pode ter vários marcadores, ou seja, vários projetos (por exemplo `contracts/token` e `contracts/vault`). Ao importar, você escolhe um.
- Os marcadores não podem ser aninhados: uma pasta com marcador abaixo de outra pasta com marcador é recusada.
- Se uma pasta com marcador tiver mais de um `.smart.c`, só o primeiro (por caminho) é importado. Os outros são ignorados e informados, e o pull e o push nunca mexem neles no GitHub.

## O que é rastreado {#what-is-tracked}

Abaixo da pasta com marcador, o Studio sincroniza estes arquivos, somente como texto UTF-8:

`.smart.c`, `.asm`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.ts`, `.md`

Os arquivos `.asm` gerados são rastreados como qualquer outro arquivo. Todo o resto nunca é baixado nem alterado: um README fora da pasta, `package.json`, `.github/`, imagens, binários e qualquer arquivo que não seja UTF-8 válido. Pastas vazias não são enviadas.

## O token do GitHub {#the-github-token}

O Studio precisa de um token de acesso pessoal de escopo detalhado (fine-grained):

1. No GitHub, crie um token fine-grained e dê a ele acesso aos repositórios que você quer sincronizar. Para um repositório de uma organização, escolha a organização como **Resource owner**; a organização pode precisar aprovar o token.
2. Defina a permissão de repositório **Contents: read and write**.
3. Cole-o no Studio quando solicitado.

O token é guardado no `localStorage` deste navegador e é enviado somente a `api.github.com`. Para alterá-lo ou esquecê-lo, abra "Token do GitHub…" no menu do projeto de um projeto vinculado ou na caixa de diálogo de importação, ou escolha "Alterar token" quando um erro disser que o GitHub rejeitou o token ou negou acesso a ele. O assistente de IA não consegue ver o token.

## Importar {#import}

Na lista de projetos, escolha "Importar do GitHub", informe `owner/repo` (ou uma URL do github.com) e uma branch e busque o repositório. O Studio lista os projetos (pastas com marcador) que encontrar, com quantos arquivos são rastreados e ignorados. Escolha um e importe-o como um novo projeto.

A mesma importação também é um tipo de projeto em **Novo projeto**: escolha ali **Importar do GitHub**. O campo de nome define o nome do projeto; ele começa com o nome da pasta (o do repositório para a raiz) e você pode alterá-lo.

## Inicializar uma pasta {#initialize-a-folder}

Se o repositório ainda não tem marcador, está vazio ou tem uma pasta existente que ainda pode receber um marcador, escolha uma pasta para inicializar (a raiz do repositório também serve). O Studio pede que você confirme e depois cria um commit no GitHub, "Initialize SmartC Studio project", que contém somente o marcador. Se a pasta já tiver um marcador inválido, o commit o sobrescreve, depois da sua confirmação. Um marcador válido é deixado em paz. Seu token precisa ter permissão para fazer push no repositório.

## Vincular um projeto existente {#link-an-existing-project}

Para um projeto que você começou no Studio, escolha "Vincular ao GitHub…" no menu do projeto e selecione um repositório, uma branch e uma pasta: uma pasta de projeto existente ou uma nova para inicializar. Vincular uma pasta sem marcador a inicializa primeiro, então seu primeiro push é um segundo commit. Vincular também pode trazer arquivos e mostra o que foi gravado e ignorado.

Se uma caixa de diálogo de conflito na hora de vincular for cancelada, o projeto continua vinculado, mas precisa de um pull para terminar.

### Outro contrato no mesmo repositório {#another-contract-in-the-same-repo}

Para adicionar um segundo contrato a um repositório que já tem um, digamos `contracts/a`, vincule o novo projeto e escolha "Inicializar uma nova pasta". Você pode digitar uma pasta que ainda não existe: o Studio sugere uma pasta irmã da primeira pasta de projeto, com o nome do seu projeto (o projeto "B" gera `contracts/b`), e você pode editá-la ou escolher uma pasta existente sem marcador. A pasta precisa ser um caminho relativo, não pode ficar acima nem abaixo de outra pasta com marcador e não pode ser, nem ficar abaixo de, um arquivo no GitHub. O Studio faz commit somente de `contracts/b/.smartc-studio` (o GitHub cria a pasta com ele), e seu primeiro push adiciona os arquivos de B ali; `contracts/a` não é tocada. A importação se limita às pastas existentes e oferece "Inicializar" sempre que pelo menos uma pasta existente puder receber um marcador.

Um selo de status mostra em que ponto você está: sincronizado, alterações locais, remoto à frente ou ambos. O Studio consulta o GitHub quando você abre o projeto e quando a janela recebe o foco, no máximo a cada 30 segundos.

Para ver onde um projeto está vinculado, passe o mouse sobre o selo, abra o menu do projeto ou olhe o cartão dele na página inicial: cada um mostra `owner/repo · branch · pasta` (`/` é a raiz do repositório). **Abrir no GitHub** no menu do projeto abre essa pasta em github.com.

## Pull {#pull}

"Pull" traz o que mudou no GitHub.

- Um arquivo alterado em apenas um dos lados é aceito silenciosamente.
- Um arquivo alterado nos dois lados é um conflito. Para cada um, escolha **Minha** ou **Deles**, com um diff das duas versões, e depois aplique.
- Logo depois de um pull, "Desfazer pull" restaura seus arquivos e o estado anterior do vínculo. Ele é recusado se você editou arquivos desde então.

## Push {#push}

"Commit & Push…" lista suas alterações e pede uma mensagem de commit. O commit vai direto para a branch vinculada; não há branches nem pull requests no Studio.

- Se a branch avançou no GitHub desde o seu último pull, o push para com "A branch avançou no GitHub — faça pull primeiro." Faça o pull, resolva os conflitos e faça o push de novo.
- Se um arquivo local estiver em um caminho onde o GitHub tem um arquivo que o Studio ignora, o push recusa e pede que você renomeie seu arquivo.

## O assistente {#the-assistant}

O assistente de IA pode verificar o status da sincronização, fazer pull e push, mas nunca vê o token. Se nenhum token estiver guardado, ele pede que você adicione um aqui. Se o GitHub rejeitar o token ou negar acesso a ele, por exemplo porque ele pode ler o repositório mas não escrever nele, o Studio mostra a mesma mensagem com "Alterar token" e o assistente pede que você altere o token.

- **Pull:** o assistente só faz pull quando não há conflitos. Com conflitos, nada muda; ele lista os arquivos e pede que você faça o pull e os resolva por conta própria.
- **Push:** todo push do assistente abre uma caixa de diálogo com o destino, os arquivos alterados e a mensagem de commit. Você pode editar a mensagem; **Negar** ou fechar a caixa de diálogo interrompe o push, assim como uma caixa deixada aberta até a chamada do assistente expirar.
- **Desfazer:** um pull feito pelo assistente faz parte da rodada dele, então **Restaurar** devolve os arquivos e o vínculo. Um push está no GitHub e lá fica.

Enquanto uma rodada do assistente roda em um projeto, seu próprio pull e push ficam desativados para ele.

## Limites {#limits}

- Somente GitHub. Outros hosts podem vir depois.
- Sem branches nem pull requests no Studio; você trabalha na branch vinculada.
- Pastas vazias não são enviadas.
- Repositórios muito grandes, cuja árvore o GitHub trunca, falham com uma mensagem.
- Um projeto é um contrato (veja acima).
