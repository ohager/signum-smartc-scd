---
title: Self-hosting
description: "Esegui SmartC Studio sul tuo computer o server, con npx o Docker."
---

## A cosa serve {#what-this-is-for}

SmartC Studio di solito gira su
[smartc-studio.signum-network.dev](https://smartc-studio.signum-network.dev). Puoi
anche eseguire lo stesso Studio per conto tuo: sul tuo computer, per non dipendere dal
sito ospitato, oppure su un server per il tuo team.

## Come funziona {#how-it-works}

- **Vengono serviti solo file.** Studio è una pagina web che gira interamente nel tuo
  browser. Chi la serve, il sito ospitato o il tuo computer, distribuisce solo i suoi
  file e non vede mai i tuoi progetti.
- **I progetti vivono nel browser, per indirizzo.** Il browser conserva progetti e
  impostazioni separatamente per ogni indirizzo. I progetti creati su
  `http://localhost:6880` non compaiono nello Studio ospitato né su un'altra porta, e
  viceversa. Per spostare i progetti usa l'esportazione e l'importazione ZIP o la
  sincronizzazione con GitHub; vedi
  [Backup e spostamento dei progetti](/it/guides/projects-and-files/#back-up-and-move-projects).
- **Sempre la stessa porta.** Entrambi i modi qui sotto usano la porta 6880, quindi
  vedi gli stessi progetti qualunque dei due usi.
- **Nodi e wallet come sempre.** Lo Studio self-hosted parla con gli stessi nodi Signum
  e con il tuo wallet proprio come quello ospitato.

## Avvialo con npx {#run-it-with-npx}

Ti serve Node.js 20 o più recente.

```bash
npx @smartc-studio/studio
```

Studio si apre nel browser su `http://localhost:6880`. Fermalo con Ctrl+C.

| Opzione | Effetto |
|---|---|
| `--port <n>` | usa un'altra porta (oppure `PORT`) |
| `--host <addr>` | resta in ascolto su un altro indirizzo (oppure `HOST`) |
| `--no-open` | non apre il browser |

## Avvialo con Docker {#run-it-with-docker}

```bash
docker run -d --name smartc-studio -p 127.0.0.1:6880:8080 --restart unless-stopped ghcr.io/ohager/smartc-studio
```

Poi apri `http://localhost:6880`. Il container serve solo i file di Studio, quindi non
ha bisogno di alcun volume: i tuoi progetti restano nel browser.

Per costruire l'immagine da solo, da una copia del
[repository](https://github.com/ohager/signum-smartc-scd):

```bash
docker compose -f apps/studio/docker/compose.yml up -d --build
```

## Renderlo raggiungibile da altri computer {#reach-it-from-other-machines}

Per impostazione predefinita, entrambi i modi ascoltano solo sul tuo computer. Per
aprire Studio alla tua rete, avvia npx con `--host 0.0.0.0` oppure pubblica la porta
del container senza `127.0.0.1:`. Metti poi HTTPS davanti, per esempio con un reverse
proxy: i browser offrono alcune funzioni di cui Studio ha bisogno, come gli appunti e
la crittografia, solo alle pagine sicure, e l'HTTP semplice è considerato sicuro solo
su `localhost`.

## Con l'assistente IA {#with-the-ai-assistant}

Se non gli si dice altro, il relay accetta solo lo Studio ospitato. La finestra Collega
assistente si accorge che Studio gira a un altro indirizzo e aggiunge `--allow-origin`
ai comandi che mostra. Vedi
[Porta e origini](/it/guides/ai-assistant/#port-and-origins).

## Aggiornare {#update}

- **npx:** avvialo una volta con `npx @smartc-studio/studio@latest`.
- **Docker:** esegui `docker pull ghcr.io/ohager/smartc-studio`, rimuovi il container
  con `docker rm -f smartc-studio` e riavvialo con il comando `docker run` qui sopra.

I tuoi progetti non ne risentono: vivono nel browser.
