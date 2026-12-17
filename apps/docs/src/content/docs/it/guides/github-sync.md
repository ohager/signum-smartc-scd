---
title: Sincronizzazione con GitHub
description: Mantieni un progetto sincronizzato con una cartella di un repository GitHub — importa, fai pull, risolvi i conflitti, fai commit e push.
---

## A cosa serve {#what-this-is-for}

Tenere un contratto in un repository GitHub: condividerlo, farne il backup, lavorarci
con altri o tenerlo accanto al resto del tuo codice, tutto da Studio.

## Come funziona {#how-it-works}

SmartC Studio può mantenere un progetto sincronizzato con una cartella di un repo GitHub. Importi un contratto da GitHub, fai pull delle modifiche altrui, risolvi i conflitti e fai commit e push delle tue, tutto dal menu del progetto. Niente gira fuori dal tuo browser: Studio comunica direttamente con `api.github.com`.

Un progetto di Studio è collegato a **una cartella** di **un branch**. **Pull** porta
dentro ciò che è cambiato su GitHub, **Commit & Push** vi invia le tue modifiche. In
Studio non ci sono branch né pull request.

## Un progetto, un contratto {#one-project-one-contract}

Un progetto di Studio è un contratto. In un repo ogni contratto vive nella propria cartella, e quella cartella contiene un piccolo file marcatore, `.smartc-studio`. È il marcatore a fare di una cartella un progetto di Studio.

```json
{ "format": 1 }
```

- `format` è la versione del marcatore. Se un repo ha un formato più recente di quello che il tuo Studio comprende, Studio dice «Questo repo richiede una versione più recente di Studio.» e non lo tocca. Le chiavi sconosciute nel marcatore vengono mantenute quando Studio lo riscrive.
- Un repo può contenere più marcatori, cioè più progetti (per esempio `contracts/token` e `contracts/vault`). Quando importi, ne scegli uno.
- I marcatori non possono essere annidati: una cartella con marcatore sotto un'altra cartella con marcatore viene rifiutata.
- Se una cartella con marcatore contiene più di un `.smart.c`, viene importato solo il primo (per percorso). Gli altri vengono saltati e segnalati, e pull e push non li toccano mai su GitHub.

## Cosa viene tracciato {#what-is-tracked}

Sotto la cartella del marcatore, Studio sincronizza questi file, solo come testo UTF-8:

`.smart.c`, `.asm`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.ts`, `.md`

I file `.asm` generati vengono tracciati come qualsiasi altro file. Tutto il resto non viene mai scaricato né modificato: un README fuori dalla cartella, `package.json`, `.github/`, immagini, binari e qualsiasi file che non sia UTF-8 valido. Le cartelle vuote non vengono inviate.

## Il token GitHub {#the-github-token}

Studio ha bisogno di un personal access token a granularità fine:

1. In GitHub, crea un token a granularità fine e dagli accesso ai repo che vuoi sincronizzare. Per un repo di un'organizzazione, scegli l'organizzazione come **Resource owner**; l'organizzazione potrebbe dover approvare il token.
2. Imposta il permesso del repository **Contents: read and write**.
3. Incollalo in Studio quando richiesto.

Il token è salvato nel `localStorage` di questo browser e viene inviato solo a `api.github.com`. Per cambiarlo o dimenticarlo, apri «Token GitHub…» nel menu del progetto di un progetto collegato o nella finestra di importazione, oppure scegli «Cambia token» quando un errore dice che GitHub ha rifiutato il token o gli ha negato l'accesso. L'assistente IA non può vedere il token.

## Importare {#import}

Nell'elenco dei progetti scegli «Importa da GitHub», inserisci `owner/repo` (o un URL github.com) e un branch, e cerca il repo. Studio elenca i progetti (le cartelle con marcatore) che trova, con quanti file sono tracciati e saltati. Scegline uno e importalo come nuovo progetto.

Lo stesso import è anche un tipo di progetto in **Nuovo progetto**: scegli lì **Importa da GitHub**. Il campo del nome stabilisce il nome del progetto; parte dal nome della cartella (quello del repo per la radice) e puoi cambiarlo.

## Inizializzare una cartella {#initialize-a-folder}

Se il repo non ha ancora un marcatore, è vuoto o ha una cartella esistente che può ancora ricevere un marcatore, scegli una cartella da inizializzare (va bene anche la radice del repo). Studio ti chiede di confermare, poi crea un commit su GitHub, «Initialize SmartC Studio project», che contiene soltanto il marcatore. Se la cartella ha già un marcatore non valido, il commit lo sovrascrive, dopo la tua conferma. Un marcatore valido viene lasciato com'è. Il tuo token deve poter fare push sul repo.

## Collegare un progetto esistente {#link-an-existing-project}

Per un progetto che hai iniziato in Studio, scegli «Collega a GitHub…» nel menu del progetto e scegli un repo, un branch e una cartella: una cartella di progetto esistente, oppure una nuova da inizializzare. Collegare una cartella senza marcatore la inizializza prima, quindi il tuo primo push è un secondo commit. Il collegamento può anche portare dentro dei file e mostra che cosa ha scritto e saltato.

Se una finestra di conflitto al momento del collegamento viene annullata, il progetto resta collegato ma richiede un pull per completare l'operazione.

### Un altro contratto nello stesso repo {#another-contract-in-the-same-repo}

Per aggiungere un secondo contratto a un repo che ne contiene già uno, diciamo `contracts/a`, collega il nuovo progetto e scegli «Inizializza una nuova cartella». Puoi digitare una cartella che non esiste ancora: Studio suggerisce una cartella sorella di quella del primo progetto, chiamata come il tuo progetto (il progetto «B» dà `contracts/b`), e puoi modificarla o scegliere invece una cartella esistente senza marcatore. La cartella deve essere un percorso relativo, non può stare sopra o sotto un'altra cartella con marcatore e non può essere, né stare sotto, un file su GitHub. Studio fa il commit solo di `contracts/b/.smartc-studio` (GitHub crea la cartella insieme al file) e il tuo primo push vi aggiunge i file di B; `contracts/a` non viene toccata. L'importazione si limita alle cartelle esistenti e offre «Inizializza» ogni volta che almeno una cartella esistente può ricevere un marcatore.

Un badge di stato mostra a che punto sei: sincronizzato, modifiche locali, remoto avanti o entrambi. Studio controlla GitHub quando apri il progetto e quando la finestra riceve il focus, al massimo ogni 30 secondi.

Per vedere dove è collegato un progetto, passa il mouse sul badge, apri il menu del progetto o guarda la sua scheda nella home page: ciascuno mostra `owner/repo · branch · folder` (`/` è la radice del repo). **Apri su GitHub** nel menu del progetto apre quella cartella su github.com.

## Pull {#pull}

«Pull» porta dentro ciò che è cambiato su GitHub.

- Un file modificato da una sola parte viene preso in silenzio.
- Un file modificato da entrambe le parti è un conflitto. Per ciascuno scegli **Mia** o **Loro**, con un diff delle due versioni, poi applica.
- Subito dopo un pull, «Annulla pull» ripristina i tuoi file e lo stato precedente del collegamento. Viene rifiutato se nel frattempo hai modificato dei file.

## Push {#push}

«Commit & Push…» elenca le tue modifiche e chiede un messaggio di commit. Il commit va direttamente al branch collegato; in Studio non ci sono branch né pull request.

- Se il branch è avanzato su GitHub dopo il tuo ultimo pull, il push si ferma con «Il branch è avanzato su GitHub — esegui prima un pull.». Fai pull, risolvi gli eventuali conflitti e fai di nuovo push.
- Se un file locale si trova in un percorso in cui GitHub ha un file che Studio salta, il push rifiuta e ti chiede di rinominare il tuo file.

## L'assistente {#the-assistant}

L'assistente IA può controllare lo stato della sincronizzazione, fare pull e push, ma non vede mai il token. Se non è salvato alcun token, ti chiede di aggiungerne uno qui. Se GitHub rifiuta il token o gli nega l'accesso, per esempio perché può leggere il repo ma non scriverci, lo Studio mostra lo stesso messaggio con «Cambia token» e l'assistente ti chiede di cambiare il token.

- **Pull:** l'assistente fa pull solo quando non ci sono conflitti. Con dei conflitti non cambia nulla; elenca i file e ti chiede di fare pull e risolverli tu stesso.
- **Push:** ogni push dell'assistente apre una finestra con la destinazione, i file modificati e il messaggio di commit. Puoi modificare il messaggio; **Nega** o la chiusura della finestra ferma il push, e lo ferma anche una finestra lasciata aperta fino alla scadenza della chiamata dell'assistente.
- **Annulla:** un pull dell'assistente fa parte del suo round, quindi **Ripristina** rimette a posto i file e il collegamento. Un push è su GitHub e vi resta.

Mentre un round dell'assistente è in corso su un progetto, il tuo pull e il tuo push sono disattivati per quel progetto.

## Limiti {#limits}

- Solo GitHub. Altri host potrebbero arrivare in futuro.
- Niente branch né pull request in Studio; lavori sul branch collegato.
- Le cartelle vuote non vengono inviate.
- I repo molto grandi, il cui albero GitHub tronca, falliscono con un messaggio.
- Un progetto è un contratto (vedi sopra).
