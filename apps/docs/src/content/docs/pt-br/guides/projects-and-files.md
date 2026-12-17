---
title: Projetos e arquivos
description: Crie, organize, faça backup e importe projetos e seus arquivos.
---

## Para que serve {#what-this-is-for}

Tudo o que você cria no SmartC Studio vive em um **projeto**: o contrato, seus testes,
cenários, anotações e o assembly compilado. Este guia mostra como criar projetos,
trabalhar com os arquivos deles e manter um backup.

## Como funciona {#how-it-works}

- **Um projeto, um contrato.** Um projeto contém exatamente um contrato `.smart.c`,
  mais os arquivos que pertencem a ele. Se um projeto chegar a ter um segundo contrato,
  o fluxo de trabalho avisa que ele é ignorado.
- **Tudo fica no seu navegador.** Os projetos são guardados no armazenamento deste
  navegador, não em um servidor. Nada é enviado a menos que você vincule o projeto ao
  GitHub ou implante o contrato.
- **Seu navegador não é um backup.** Limpar os dados do site, trocar de navegador ou
  usar uma janela privada significa que seus projetos não estarão lá. Baixe um ZIP de
  tudo o que for importante ou mantenha a sincronização com o GitHub.

:::caution
O SmartC Studio está em beta. Ainda podem acontecer mudanças na forma como os projetos
são armazenados. Exporte seus projetos com regularidade.
:::

## Criar um projeto {#create-a-project}

Clique em **Novo projeto** na página inicial (ou em **+** ao lado de **Projetos** na
barra lateral) e escolha um **Tipo de projeto**:

| Tipo de projeto                                | O que você recebe                                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Começar com um exemplo (Tip Jar)**           | Um contrato pequeno e comentado, com testes e um cenário — o mesmo que o [início rápido](/pt-br/quick-start/) usa |
| **Criar novo contrato inteligente**            | Um contrato inicial com a estrutura habitual: um loop de transações e um `switch` no código de método |
| **Inspecionar contrato(s) inteligente(s)**     | Uma lista de observação para olhar contratos que já estão na blockchain, sem nenhum código       |
| **Importar do GitHub** | Um projeto a partir de uma pasta de um repositório do GitHub, vinculado para pull e push — veja [Sincronização com o GitHub](/pt-br/guides/github-sync/) |

O nome que você digita passa a ser o nome do projeto. Os nomes de projeto são únicos; se
o nome já estiver em uso, o Studio acrescenta um número.

## Trabalhar com arquivos {#work-with-files}

Abra um projeto na barra lateral para ver seus arquivos. O menu de uma pasta oferece:

- **Adicionar arquivo**: um novo contrato (`.smart.c`), cenário (`.scenario.json`),
  teste (`.test.ts`), lista de observação de inspeção, Label Map ou anotação em
  Markdown (`.md`).
- **Nova pasta**, para agrupar arquivos, por exemplo os testes em `tests/`.
- **Enviar arquivo(s)…**, **Importar ZIP…** e **Importar pasta…** para trazer arquivos
  do seu computador.
- **Baixar (zip)**, para salvar a pasta com todos os seus arquivos.

Os arquivos podem ser renomeados e excluídos pelo próprio menu. Excluir não pode ser
desfeito.

Todo editor tem as mesmas ações de arquivo na barra de ferramentas:

| Ação               | Atalho (Windows/Linux)                    | Atalho (Mac)                       |
| ------------------ | ----------------------------------------- | ---------------------------------- |
| Salvar             | <kbd>Ctrl</kbd>+<kbd>S</kbd>              | <kbd>⌘</kbd><kbd>S</kbd>           |
| Baixar arquivo     | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> | <kbd>⇧</kbd><kbd>⌘</kbd><kbd>S</kbd> |
| Formatar documento | <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>  | <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd> |

A barra de ferramentas mostra **Tudo salvo** quando não há alterações pendentes.

Veja [Tipos de arquivo](/pt-br/reference/file-types/) para saber para que serve cada arquivo.

## Fazer backup e mover projetos {#back-up-and-move-projects}

- **Fazer backup:** use **Baixar (zip)** na pasta do projeto. Guarde o ZIP em um lugar
  seguro.
- **Restaurar ou mover para outro navegador:** clique em **Importar** na página inicial
  (ou no ícone de envio ao lado de **Projetos**) e escolha o ZIP.
- **Manter no GitHub:** vincule o projeto a uma pasta de um repositório do GitHub e
  envie suas alterações. Veja [Sincronização com o GitHub](/pt-br/guides/github-sync/).

## A página inicial {#the-home-page}

A página inicial mostra **Continue de onde parou** (os arquivos que você abriu por
último), seus **Projetos**, **Como funciona** (cada etapa abre sua parte do início
rápido) e os links de **Aprender**, incluindo esta documentação.
