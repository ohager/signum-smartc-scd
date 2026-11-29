---
title: Hospedagem própria
description: "Rode o SmartC Studio no seu próprio computador ou servidor, com npx ou Docker."
---

## Para que serve {#what-this-is-for}

O SmartC Studio normalmente roda em
[smartc-studio.signum-network.dev](https://smartc-studio.signum-network.dev). Você
também pode rodar o mesmo Studio por conta própria: no seu computador, para não
depender do site hospedado, ou em um servidor para a sua equipe.

## Como funciona {#how-it-works}

- **Só arquivos são servidos.** O Studio é uma página web que roda inteiramente no seu
  navegador. Quem a serve, o site hospedado ou o seu computador, só entrega os arquivos
  dela e nunca vê os seus projetos.
- **Os projetos ficam no navegador, por endereço.** O navegador guarda projetos e
  configurações separadamente para cada endereço. Projetos criados em
  `http://localhost:6880` não aparecem no Studio hospedado nem em outra porta, e
  vice-versa. Para mover projetos, use a exportação e a importação em ZIP ou a
  sincronização com o GitHub; veja
  [Fazer backup e mover projetos](/pt-br/guides/projects-and-files/#back-up-and-move-projects).
- **Sempre a mesma porta.** As duas formas abaixo usam a porta 6880, então você vê os
  mesmos projetos, qualquer que seja a forma que usar.
- **Nós e carteiras como sempre.** O Studio hospedado por você fala com os mesmos nós
  da Signum e com a sua carteira, igual ao hospedado.

## Rodar com npx {#run-it-with-npx}

Você precisa do Node.js 20 ou mais recente.

```bash
npx @smartc-studio/studio
```

O Studio abre no seu navegador em `http://localhost:6880`. Pare-o com Ctrl+C.

| Opção | Faz |
|---|---|
| `--port <n>` | usa outra porta (ou `PORT`) |
| `--host <addr>` | escuta em outro endereço (ou `HOST`) |
| `--no-open` | não abre o navegador |

## Rodar com Docker {#run-it-with-docker}

```bash
docker run -d --name smartc-studio -p 127.0.0.1:6880:8080 --restart unless-stopped ghcr.io/ohager/smartc-studio
```

Depois abra `http://localhost:6880`. O contêiner só serve os arquivos do Studio, por
isso não precisa de volume: os seus projetos ficam no navegador.

Para construir a imagem você mesmo, a partir de uma cópia do
[repositório](https://github.com/ohager/signum-smartc-scd):

```bash
docker compose -f apps/studio/docker/compose.yml up -d --build
```

## Acessar de outras máquinas {#reach-it-from-other-machines}

Por padrão, as duas formas só escutam no seu próprio computador. Para abrir o Studio
para a sua rede, inicie o npx com `--host 0.0.0.0` ou publique a porta do contêiner sem
`127.0.0.1:`. Depois coloque HTTPS na frente, por exemplo com um proxy reverso: os
navegadores só oferecem alguns recursos de que o Studio precisa, como a área de
transferência e a criptografia, a páginas seguras, e HTTP simples só conta como seguro
em `localhost`.

## Com o assistente de IA {#with-the-ai-assistant}

Sem outra indicação, o relay só aceita o Studio hospedado. A caixa de diálogo Conectar
percebe que o Studio roda em outro endereço e acrescenta `--allow-origin` aos comandos
que mostra. Veja [Porta e origens](/pt-br/guides/ai-assistant/#port-and-origins).

## Atualizar {#update}

- **npx:** inicie uma vez com `npx @smartc-studio/studio@latest`.
- **Docker:** rode `docker pull ghcr.io/ohager/smartc-studio`, remova o contêiner com
  `docker rm -f smartc-studio` e inicie-o de novo com o comando `docker run` acima.

Os seus projetos não são afetados: eles ficam no navegador.
