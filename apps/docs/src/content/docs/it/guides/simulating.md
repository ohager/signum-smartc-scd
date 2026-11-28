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

Uno scenario è un file `.scenario.json`:

```json
{
  "version": 2,
  "creator": "555",
  "accounts": [
    { "id": "1001", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "block": 1, "sender": "1001", "amount": "2_2500_0000" },
    { "block": 2, "sender": "555", "amount": "2500_0000", "messageHex": "0100000000000000" }
  ]
}
```

| Campo          | Significato                                                                |
| -------------- | -------------------------------------------------------------------------- |
| `creator`      | L'account che distribuisce il contratto                                    |
| `accounts`     | Gli account e i loro saldi iniziali, in planck (1 SIGNA = `1_0000_0000`)   |
| `transactions` | Ciò che arriva al contratto: `block` (da 1), `sender`, `amount`            |
| `message`      | Facoltativo: un messaggio di testo                                         |
| `messageHex`   | Facoltativo: un messaggio binario, come un codice metodo (vedi sotto)      |
| `txId`         | Facoltativo: un ID di transazione fisso; casuale se omesso                 |

I numeri si scrivono come stringhe e i separatori `_` sono ammessi. L'editor controlla
il file mentre scrivi e non simula uno scenario che non riesce a leggere;
**Simula** nella barra degli strumenti dell'editor di scenari lo esegue.

`messageHex` contiene il messaggio come numeri di 8 byte ciascuno, dal byte meno
significativo: il codice metodo `1` è `0100000000000000`, il metodo `2` con
l'argomento `100` è `0200000000000000` seguito da `6400000000000000`. Nei test,
`asHexMessage([2n, 100n])` costruisce la stessa stringa.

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
