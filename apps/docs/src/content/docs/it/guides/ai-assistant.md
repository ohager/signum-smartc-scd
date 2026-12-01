---
title: Assistente IA
description: Lascia che un agente di programmazione come Claude Code lavori sui tuoi progetti, mentre tu guardi e resti al comando.
---

## A cosa serve {#what-this-is-for}

Lasciare che un agente di programmazione come Claude Code o Codex scriva, testi e
corregga il tuo contratto al posto tuo, dentro SmartC Studio, mentre guardi ogni
modifica e puoi fermarla o annullarla in qualsiasi momento.

## Come funziona {#how-it-works}

L'agente parla MCP con un piccolo relay locale, `@smartc-studio/mcp`, e il relay inoltra ogni chiamata di strumento alla scheda di Studio che hai collegato. Vedi che cosa fa, puoi prendere il controllo in qualsiasi momento e puoi annullare con un clic qualsiasi round del suo lavoro.

Tre idee reggono il resto di questa guida:

- **Round.** L'assistente lavora a round. Mentre un round è in corso, il progetto è
  bloccato per te; quando finisce, il progetto torna a te.
- **Resti tu al comando.** Sei tu a consentire la connessione, puoi prendere il
  controllo in qualsiasi momento e puoi ripristinare il progetto com'era prima di
  qualsiasi round.
- **Mai denaro.** L'assistente non ha strumenti per wallet, passphrase, account o
  distribuzione. Quelli restano tuoi.

## Cosa può e cosa non può fare l'assistente {#what-the-assistant-can-and-cannot-do}

L'assistente può leggere e modificare i file del progetto, compilare, eseguire il lint, analizzare il gas ed eseguire i test. Scrive solo nei tipi di file di un progetto (`.smart.c`, `.test.ts`, `.ts`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.md`) e solo dentro il tuo spazio di lavoro di Studio.

Può anche:

- **Creare, eliminare, spostare e rinominare cartelle e file** dentro un progetto. Non può creare, eliminare o rinominare interi progetti (può crearne uno nuovo) e non può spostare nulla da un progetto a un altro. Un progetto tiene un solo contratto: una ridenominazione che aggiungerebbe un secondo `.smart.c` viene rifiutata.
- **Scrivere ed eseguire scenari.** I file di scenario che il simulatore non riesce a leggere vengono rifiutati quando l'assistente li scrive. `run_scenario` esegue uno scenario sul contratto del progetto in background, con lo stesso simulatore del debugger, e riporta per ogni blocco lo stato del contratto, il saldo e le transazioni emesse, più le variabili finali e il registro. Non tocca mai la tua sessione di debug.
- **Sincronizzarsi con GitHub** sui progetti che hai collegato: controllare lo stato, fare pull e push. Un pull va a buon fine solo se non ha conflitti; i conflitti spetta a te risolverli con **Pull** nel menu del progetto. Ogni push apre una finestra di conferma con i file modificati e il messaggio di commit, che puoi modificare; **Nega** o la chiusura della finestra ferma il push. Il token GitHub resta nel tuo browser e l'assistente non lo vede mai. Vedi [Sincronizzazione con GitHub](/it/guides/github-sync/).

Tutto questo appartiene al round dell'assistente: Ripristina annulla anche le modifiche alle cartelle e un pull, compreso il collegamento a GitHub, così il push successivo non annulla le modifiche su GitHub. Un push non può essere annullato da Ripristina; è già su GitHub.

Non può mai toccare wallet, passphrase, account o reti e non può distribuire. Quegli strumenti non esistono, quindi non possono essere chiamati, comunque venga istruito un agente. Ripristinare un round spetta a te, non all'agente.

Il relay ascolta solo su `127.0.0.1`. Possono connettersi solo le origini proprie di Studio; le origini localhost solo quando il relay gira con `--dev`.

## Configurazione {#setup}

Il modo più rapido: apri la finestra Collega assistente in Studio (icona dell'assistente, in alto a destra). Mostra questi passaggi per Claude Code, Codex e altri agenti, con i comandi già compilati per la tua porta, pronti da copiare.

**Claude Code:** un solo comando installa lo [skill signum-smartc](https://github.com/ohager/signum-smartc-skill) insieme al relay, come plugin:

```sh
claude plugin install signum-smartc --marketplace ohager/signum-smartc-skill
```

Riavvia Claude Code. `/plugin` mantiene aggiornati skill e relay. Su Claude Code precedente alla 2.1.275, esegui prima `claude plugin marketplace add ohager/signum-smartc-skill`, poi `claude plugin install signum-smartc@signum`. Un relay che hai registrato a mano con il comando predefinito (`claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp`) continua a funzionare; Claude Code salta la copia identica del plugin. Un relay registrato a mano con altri argomenti non è identico: rimuovilo prima con `claude mcp remove smartc-studio --scope user`, altrimenti l'agente vede due relay. Il relay del plugin usa la porta predefinita e lo Studio ospitato; per qualsiasi altra cosa usa i passaggi manuali qui sotto (la finestra Collega assistente passa a quelli da sola).

**Codex, altri agenti, o una porta o un'origine personalizzata:**

1. Registra il relay presso il tuo agente.

   Claude Code:

   ```sh
   claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Codex:

   ```sh
   codex mcp add smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Altri client MCP:

   ```json
   { "mcpServers": { "smartc-studio": { "command": "npx", "args": ["-y", "@smartc-studio/mcp"] } } }
   ```

2. Installa lo skill signum-smartc. Insegna all'agente il linguaggio SmartC e il flusso di test, così i risultati sono molto migliori. Un solo comando lo installa in Claude Code, Codex e negli altri agenti che trova:

   ```sh
   npx skills add ohager/signum-smartc-skill -g
   ```

3. Riavvia il tuo agente perché carichi entrambi.

**Windows:** su Windows nativo (non WSL), gli agenti non possono avviare `npx` direttamente come server MCP. Racchiudilo in `cmd /c`, ad es. `claude mcp add --scope user smartc-studio -- cmd /c npx -y @smartc-studio/mcp` oppure `codex mcp add smartc-studio -- cmd /c npx -y @smartc-studio/mcp`, e `"command": "cmd", "args": ["/c", "npx", "-y", "@smartc-studio/mcp"]` nelle configurazioni JSON. Se il relay del plugin non parte su Windows, disattivalo in `/mcp` e registra il relay in questo modo.

Richiede Node 20 o successivo. Aggiorna il relay con `npx @smartc-studio/mcp@latest`.

## Collegare e consentire {#connect-and-allow}

1. Avvia il tuo agente. Avvia da solo il relay.
2. In Studio fai clic sull'icona dell'assistente in alto a destra e scegli **Collega assistente**. La porta predefinita è `6890`. Un puntino sull'icona mostra lo stato della connessione: verde quando è collegato, pulsante durante la connessione, rosso quando serve la tua attenzione.
3. Studio mostra il nome dell'agente che vuole accedere. Fai clic su **Consenti**.

Studio e relay restano ora collegati finché non fai clic su **Scollega** o non chiudi la scheda.

### Porta e origini {#port-and-origins}

Usa un'altra porta con `--port <n>` o `SMARTC_STUDIO_PORT` e inserisci la stessa porta nella finestra Collega assistente. Le porte 6876 e 6877 sono riservate. Se ospiti Studio in proprio, consenti la sua origine con `--allow-origin <origin>` (ripetibile):

```toml
[mcp_servers.smartc-studio]
command = "npx"
args = ["-y", "@smartc-studio/mcp", "--allow-origin", "https://studio.example.com"]
```

## Lavorare con l'assistente {#working-with-the-assistant}

### Round e blocco {#rounds-and-the-lock}

Un **round** inizia con la prima chiamata di scrittura dell'assistente in un progetto e finisce dopo 60 secondi senza alcuna chiamata rivolta a quel progetto. Studio salva i tuoi file aperti e crea un checkpoint quando un round inizia.

Mentre un round è in corso, il progetto è bloccato: un banner dice «L'assistente IA sta lavorando su questo progetto» e gli editor sono di sola lettura. Due progetti eseguono due round indipendenti e tutti gli altri progetti restano liberi di essere modificati.

### Prendere il controllo {#take-over}

**Prendi il controllo** nel banner termina subito il round e libera gli editor. La successiva scrittura dell'assistente viene rifiutata con il suggerimento di rileggere i file prima di scrivere di nuovo.

### Modalità Segui {#follow-mode}

L'interruttore **Segui** nel banner (attivo per impostazione predefinita) apre i file che l'assistente modifica nel progetto che stai guardando, scorre fino alla prima modifica e la evidenzia. Se sei in un altro progetto, Studio non ti porta via; un puntino nella barra laterale segnala invece il file modificato.

### Indicatori nel margine {#gutter-markers}

Dopo un round, l'editor segna le righe rispetto al checkpoint preso all'inizio del round: le righe nuove in verde, quelle modificate in blu, quelle rimosse in rosso. Fai clic su un indicatore per vedere il testo precedente. Gli indicatori restano finché non finisce il round successivo di quel progetto.

### Attività, Ripristina e Annulla ripristino {#activity-restore-and-undo-restore}

Apri **Attività** nello stato della connessione per vedere che cosa ha fatto l'assistente, raggruppato per round, con il risultato di ogni chiamata (compilazione, test, lint, gas). **Mostra modifiche** mostra un diff per un file scritto.

**Ripristina allo stato precedente a questo round** riporta il progetto allo stato che aveva all'inizio di quel round. I file creati dopo vengono rimossi e quelli eliminati tornano. Ripristinare un round più vecchio scarta anche i round successivi dell'assistente in quel progetto, e Studio lo dice; i file modificati dopo il round sono elencati prima che tu confermi. Ripristina crea prima un checkpoint, quindi il toast offre **Annulla ripristino**, e il round mantiene un pulsante **Annulla ripristino** finché non ripristini di nuovo quel progetto. Un annullamento crea il proprio checkpoint, quindi può essere rifatto. Dopo un ripristino o un annullamento, la successiva scrittura dell'assistente fallisce con `user_took_over`, così rilegge prima i file.

Il feed delle attività vive in memoria per la sessione; persistono solo i checkpoint.

## Diagnostica dell'editor senza un agente {#editor-diagnostics-without-an-agent}

Studio controlla i tuoi file `.smart.c` nell'editor anche quando nessun assistente è collegato:

- Il **lint** segnala controlli del mittente mancanti, invii senza controllo del saldo, cicli senza limite, uno `switch` senza `default:`, `#pragma version` mancante o diverso, `#pragma optimizationLevel` mancante, handler `catch` mancante, errori che si ripetono attraverso `catch` e parametri di distribuzione sovrascritti prima di `main`.
- L'analisi del **gas** confronta il costo del caso peggiore con `activationAmount` e suggerisce un valore che lo copra. Viene eseguita quando fai clic su **Compila** o **Verifica gas**.

L'assistente usa gli stessi controlli tramite i suoi strumenti `lint` e `analyze_gas`.

## Risoluzione dei problemi {#troubleshooting}

**Porta occupata / `another_session_connected`.** Un altro relay (per esempio di una seconda sessione di agente) occupa già la porta, quindi le chiamate del tuo agente falliscono con `another_session_connected`. Chiudi l'altra sessione, oppure dai a questa un'altra porta con `--port` e inseriscila nella finestra Collega assistente. Un relay occupato riprova ogni 3 secondi e prende la porta da solo quando l'altra sessione finisce.

**Relay o Studio obsoleto / `protocol_mismatch`.** Relay e Studio parlano versioni di protocollo diverse. Se Studio dice che il relay è obsoleto, esegui `npx @smartc-studio/mcp@latest` e riavvia il tuo agente. Se ti chiede di ricaricare, ricarica la scheda di Studio.

**Richiesta di permesso per la rete locale del browser (da confermare).** Una pagina su `https://` che si connette a `ws://127.0.0.1` può far chiedere ad alcuni browser il permesso di accedere ai dispositivi della tua rete locale. Consenti. Il comportamento in Chrome, Firefox, Safari e Brave è ancora in verifica.

**Studio non è riuscito a raggiungere il relay.** Controlla che il tuo agente sia in esecuzione, che la porta corrisponda e che l'origine di Studio sia consentita (`--allow-origin` per Studio ospitato in proprio).

**Un'altra scheda ha preso il controllo.** Solo una scheda di Studio alla volta è collegata. Apri il menu dell'assistente (in alto a destra) nella scheda che vuoi, scegli **Collega assistente** e conferma **Prendi il controllo**.
