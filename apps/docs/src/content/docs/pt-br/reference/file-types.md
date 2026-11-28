---
title: Tipos de arquivo
description: Todos os tipos de arquivo que um projeto do Studio pode conter.
---

| Arquivo                  | Extensão         | O que é                                                                                        | Abre em                      |
| ------------------------ | ---------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| Contrato SmartC          | `.smart.c`       | O código-fonte do contrato. Um por projeto.                                                    | Editor SmartC                |
| Assembly                 | `.asm`           | O contrato compilado, gravado por **Compilar**. Mostra páginas, memória, rótulos, código de máquina; implante a partir daqui. | Editor de assembly           |
| Teste                    | `.test.ts`       | Testes unitários do contrato.                                                                  | Editor de testes ([Testes](/pt-br/guides/testing/)) |
| Auxiliar de teste        | `.ts`            | TypeScript compartilhado pelos testes, como IDs de conta ou construtores de cenário, importado pelos arquivos `.test.ts`. | Editor de testes             |
| Cenário                  | `.scenario.json` | Transações para o simulador.                                                                   | Editor de cenários ([Simulação](/pt-br/guides/simulating/#write-a-scenario)) |
| Label Map                | `.labels.json`   | Nomes e formatos para os slots de memória e as chaves de map do contrato; marca os parâmetros de implantação. | Editor de Label Map          |
| Lista de observação de inspeção | `.inspect.json` | Contratos implantados para olhar no inspetor.                                           | Inspetor                     |
| Markdown                 | `.md`            | Anotações, um README, instruções.                                                              | Editor de Markdown           |

Todos são texto simples, e a [sincronização com o GitHub](/pt-br/guides/github-sync/#what-is-tracked)
mantém todos eles sincronizados. Os outros arquivos são ignorados pelo Studio.
