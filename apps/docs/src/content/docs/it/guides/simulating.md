---
title: Simulazione e debug
description: Esegui il tuo contratto passo passo su una blockchain simulata con scenari e punti di interruzione — e ispeziona i contratti già distribuiti.
---

## A cosa serve {#what-this-is-for}

Vedere il tuo contratto al lavoro: eseguirlo blocco dopo blocco su una blockchain
finta, fermarsi a qualsiasi riga, guardare ogni variabile e vedere che cosa invia. E,
una volta distribuito, osservare il contratto reale sulla blockchain.

## Come funziona {#how-it-works}

- Il tuo contratto gira su una **blockchain Signum inventata** dentro il browser. Sulla
  rete reale non succede nulla.
- Uno **scenario** fornisce le transazioni che lo stimolano: chi invia cosa, in quale
  blocco.
- **I blocchi esistono solo quando li forgi**; è ciò che fa **⛏ Blocco successivo**.
  Ogni blocco consegna le transazioni previste per esso e il contratto gira.
- I **punti di interruzione** fermano il contratto a una riga; **Passo** avanza di una
  riga di codice sorgente.

## Aprire il simulatore {#open-the-simulator}

Fai clic su **Simula** nella barra del flusso di lavoro. Scegli uno scenario
dall'elenco **Scenario** in alto. Un progetto senza scenario offre due vie d'accesso:
**Crea il primo scenario**, oppure **Esegui passo passo con il predefinito
integrato**, una singola transazione di attivazione, sufficiente per vedere il
contratto partire.

**+ Nuovo** crea un altro scenario per questo contratto.

## Scrivere uno scenario {#write-a-scenario}

Uno scenario è un file `.scenario.json`. Le sue transazioni usano il formato proprio del simulatore, quindi lo stesso file funziona anche in un test (vedi sotto).

```json
{
  "version": 3,
  "accounts": [
    { "id": "1001", "balance": "100_0000_0000", "label": "alice" },
    { "id": "555", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "blockheight": 0, "sender": "1001", "recipient": "1", "amount": "2_2500_0000" },
    { "blockheight": 1, "sender": "555", "recipient": "1", "amount": "2500_0000", "messageArr": ["1"] }
  ]
}
```

| Campo          | Significato                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------- |
| `transactions` | Cosa succede: `blockheight` (da 0), `sender`, `recipient`, `amount`                                 |
| `messageArr`   | Facoltativo: il messaggio come numeri, ad es. `["2", "100"]` per il metodo 2 con l'argomento 100    |
| `messageText`  | Facoltativo: un messaggio di testo                                                                  |
| `messageHex`   | Facoltativo: il messaggio in esadecimale, 8 byte per numero, byte meno significativo per primo      |
| `txid`         | Facoltativo: un id di transazione fisso; casuale se omesso                                          |
| `accounts`     | Facoltativo: saldi iniziali in planck (1 SIGNA = `1_0000_0000`), così nessun saldo diventa negativo. Un `label` dà un nome all'account nella tabella; senza `balance` gli dà solo un nome |
| `creator`      | Facoltativo: l'account che distribuisce il contratto; `555` se omesso                               |
| `contractId`   | Facoltativo: l'id del contratto (vedi sotto)                                                        |
| `initializers` | Facoltativo: valori per i define `TESTBED_` del contratto, come nei test                            |

I numeri si scrivono come stringhe e i separatori `_` sono ammessi. L'editor controlla il file mentre scrivi e non simula uno scenario che non riesce a leggere; **Simula** nella barra degli strumenti dell'editor di scenari lo esegue.

Il contratto riceve l'id da `contractId`, altrimenti il `recipient` comune a tutte le transazioni, altrimenti `999`. Se le transazioni vanno a destinatari diversi, ad esempio un pagamento a un altro account, imposta `contractId`. I file nel formato precedente (`"version": 2`, con `block` da 1) si caricano ancora.

`initializers` seguono le regole del testbed: un numero JSON è un numero, una stringa è testo di al massimo 8 caratteri. Gli id di account sono spesso troppo grandi per un numero JSON; scrivili come stringa che termina con `n`, ad esempio `"12345678901234567890n"`.

### Modificarlo come tabella {#edit-it-as-a-table}

L'editor degli scenari apre uno scenario come tabella; **JSON** nella sua barra degli strumenti mostra il file stesso, **Tabella** torna indietro.

- Una riga per transazione: blocco (contato da 1, come nel simulatore), mittente, destinatario, importo in SIGNA, messaggio e un **?** per la descrizione: passaci sopra per leggere tutto il testo, cliccaci per modificarlo.
- Il messaggio appare in pagine di quattro numeri, come lo legge il contratto. Fai clic su `dec` sopra una cella per vederla come `hex` o `text`; ciò che digiti viene letto in quel formato. Il primo numero mostra il nome del metodo dai `#define` del contratto, e la freccia accanto sceglie un metodo.
- Un `label` in `accounts` dà un nome a un account ovunque compaia il suo id; il creator e il contratto hanno già un nome. Un account con `label` e senza `balance` non riceve un saldo iniziale.
- Le righe di commento `//` subito sopra una transazione sono la sua descrizione; modificare la descrizione riscrive quelle righe.
- Ogni modifica viene salvata subito e tocca solo ciò che hai cambiato: commenti, spaziature e il modo in cui sono scritti i numeri restano come sono.

La tabella legge JSON con commenti. Un file che usa altra sintassi JSON5, come chiavi senza virgolette, si apre nella vista JSON. Un file nel formato precedente (`"version": 2`) è mostrato in sola lettura; **Converti in v3** lo riscrive nel formato attuale e ne conserva i commenti.

### Usare lo stesso file in un test {#use-the-same-file-in-a-test}

Importa lo scenario in un test e passa le sue transazioni al testbed:

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

Il testbed numera i contratti da `1`, quindi uno scenario per un test come questo invia a `"recipient": "1"`. Con `loadContract(code, { contractId: 999n })`, usa `"999"`.

## Eseguire e avanzare passo passo {#run-and-step}

| Controllo              | Cosa fa                                                              |
| ---------------------- | -------------------------------------------------------------------- |
| **▶ Avvia / Continua** | Esegue fino a un punto di interruzione o fino alla fine del round    |
| **Passo**              | Avanza di una riga di codice sorgente                                |
| **Passo di istruzione** | Avanza di un'istruzione AT (nella vista `asm`)                     |
| **⛏ Blocco successivo** | Forgia il blocco successivo e ne consegna le transazioni            |
| **⟳ Reimposta**        | Ricomincia lo scenario da capo                                       |

La barra degli strumenti mostra il blocco corrente, lo stato (**pronto**, **in
esecuzione**, **fermo**, **terminato** o **errore**), i passi eseguiti e la riga
corrente. Quando un round è finito, forgia il blocco successivo e premi di nuovo
**▶ Avvia** per eseguirlo.

Passa da **source** ad **asm** per seguire il contratto in SmartC o nell'assembly AT
compilato.

### Punti di interruzione {#breakpoints}

Fai clic sul numero di una riga per impostare o rimuovere un punto di interruzione. Il
pannello **Punti di interruzione** li elenca.

## Guardare dentro {#look-inside}

**Stato del contratto** sulla destra ha queste schede:

- **Variabili**: ogni variabile del contratto e il suo valore attuale. I campi delle
  struct compaiono come `struct_field`. **mostra interne** aggiunge le variabili di
  supporto del compilatore.
- **Registri**: i registri AT A e B.
- **Map**: le voci delle map del contratto, raggruppate per `key1`, ogni `key2` con il
  suo valore. Include ciò che il blocco in esecuzione ha scritto finora; un valore
  modificato da un passo lampeggia.
- **Osserva**: solo le variabili che scegli.
- **Emesse**: le transazioni inviate dal contratto, con destinatario e importo.

**Stato del registro** mostra la blockchain simulata: ogni account con il suo saldo
(compresi il contratto e le commissioni pagate) e ogni transazione finora. I
pagamenti inviati dal contratto arrivano con il blocco successivo.

Il pulsante di apertura in una finestra separata apre una **dashboard di debug in
tempo reale** in un'altra scheda, comoda su un secondo schermo.

:::tip
Un test può passare le sue transazioni al simulatore: seleziona il test nell'editor
dei test e fai clic su **Simula**. Vedi
[Test](/it/guides/testing/#step-through-what-a-test-did).
:::

## Ispezionare un contratto distribuito {#inspect-a-deployed-contract}

Quando un contratto è sulla blockchain, l'**inspector** ne mostra lo stato in tempo
reale. Crea un progetto **Ispeziona smart contract** (oppure aggiungi un file
**Watchlist di ispezione**) e fai clic su **Aggiungi contratto**: inserisci il suo ID
e scegli la rete (Mainnet, Testnet, una testnet locale, il nodo usato dal tuo wallet o
un nodo personalizzato).

Per ogni contratto l'inspector mostra:

- **Panoramica**: nome, descrizione, creatore, saldo, stato (in esecuzione, fermo,
  terminato, congelato o morto), hash del codice, blocco di creazione e attivazione
  minima;
- **Stack dei dati**: la memoria grezza, slot per slot, con ogni interpretazione di un
  valore;
- **Map**: le voci di map del contratto, per `key1`.

Una **Label Map** (`.labels.json`) dà agli slot grezzi i nomi e i formati delle
variabili. Dopo la distribuzione da Studio, **Ispeziona** nel messaggio di successo
apre il nuovo contratto con etichette generate dal tuo sorgente.
