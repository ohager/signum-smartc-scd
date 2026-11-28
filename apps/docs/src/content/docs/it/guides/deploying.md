---
title: Distribuzione
description: Distribuisci il tuo contratto sulla Testnet o sulla Mainnet e guardalo andare in produzione.
---

## A cosa serve {#what-this-is-for}

Pubblicare il tuo contratto sulla blockchain Signum perché account reali possano
usarlo, prima sulla Testnet per provarlo gratis, poi sulla Mainnet.

## Come funziona {#how-it-works}

- **Distribuire è una transazione.** Il tuo wallet firma una transazione che porta il
  contratto compilato. Quando è inclusa in un blocco, il contratto esiste sulla
  blockchain con un proprio ID account.
- **Un contratto distribuito non può essere modificato né eliminato.** Per correggere
  un bug distribuisci un nuovo contratto. Testa a fondo prima e prova sempre sulla
  Testnet.
- **Costa una commissione.** La commissione dipende dalla dimensione del contratto. La
  pagina di distribuzione mostra il minimo.
- **Il tuo wallet firma, Studio non vede mai le tue chiavi.** Studio prepara la
  transazione e l'estensione per browser XT Wallet ti chiede di confermarla.

## Collegare un wallet {#connect-a-wallet}

Fai clic su **Connetti wallet** in basso a sinistra nella barra laterale e scegli
**Connetti alla Testnet** o **Connetti alla Mainnet**. XT Wallet deve essere impostato
su un nodo della stessa rete; in caso contrario Studio indica quale rete si aspettava.
Una volta collegato, la barra laterale mostra il tuo account e il tuo saldo.

## Distribuire {#deploy}

Apri la pagina di distribuzione con **Distribuisci** nella barra del flusso di lavoro
(oppure **Distribuisci** nell'editor `.asm`). Compila il contratto e mostra:

1. **Riepilogo del contratto**: la dimensione del codice e la **commissione minima**
   per distribuire.
2. **Distribuisci per riferimento** (vedi sotto): scegli **Distribuzione completa** per
   un nuovo contratto.
3. **Parametri**, se il contratto ne ha (vedi sotto).
4. **Impostazioni di distribuzione**:
   - **Importo di attivazione (SIGNA)**: preso da `#program activationAmount`.
   - **Commissione della transazione (SIGNA)**: almeno il minimo mostrato.
   - **Scadenza (minuti)**: quanto tempo può impiegare la rete a includere la
     transazione, al massimo 1440.

Fai clic su **Distribuisci contratto**. Studio passa per **Preparazione della
transazione**, **Conferma nel wallet** (conferma in XT Wallet), **Trasmissione** e
**Distribuito**. Il messaggio di successo mostra l'ID della transazione, un link
all'explorer e **Ispeziona**, che apre il nuovo contratto nell'[inspector](/it/guides/simulating/#inspect-a-deployed-contract).

Il contratto diventa attivo quando la sua transazione è in un blocco, di solito entro
pochi minuti. Il passaggio **Distribuisci** della barra del flusso di lavoro mostra
quante distribuzioni di questo codice esistono sulla rete e quante sono tue.

## Parametri {#parameters}

Alcuni contratti ricevono valori alla distribuzione: un proprietario, una commissione,
l'ID di un altro contratto. Vengono scritti nello stack dei dati del contratto quando
viene distribuito, così lo stesso codice può essere distribuito molte volte con
impostazioni diverse.

Per fare di una variabile un parametro di distribuzione, segna il suo slot come
parametro nella **Label Map** del contratto (`param: true`). La pagina di
distribuzione mostra allora un campo per ciascuno, nel formato indicato dalla Label
Map (un numero, un indirizzo, un breve testo fino a 8 byte e così via), con
un'anteprima dello stack dei dati risultante.

:::caution
Il codice di primo livello di un contratto viene eseguito alla prima attivazione e può
sovrascrivere un parametro. Studio ti avvisa quando succede («Sovrascritto dalla riga
… alla prima attivazione») e ti chiede di confermare.
:::

## Distribuire per riferimento {#deploy-by-reference}

Quando il codice di un contratto è già sulla blockchain, altre istanze dello stesso
codice possono essere distribuite **per riferimento**: vengono inviati solo i dati,
quindi costa molto meno. Studio cerca distribuzioni esistenti di questo identico codice
(collega XT Wallet in modo che possa interrogare il nodo) e le elenca come candidate.
Scegli **Per riferimento** e seleziona l'originale. L'importo di attivazione e le
pagine di memoria vengono dall'originale.

## Contratti grandi {#large-contracts}

- Fino a **8 KiB**, un contratto viene distribuito tramite XT Wallet come descritto
  sopra.
- Tra **8 e 10 KiB**, XT Wallet non può firmarlo. Studio offre allora una
  **Distribuzione di un contratto grande** che firma con la passphrase del tuo account.
- Oltre **10 KiB** (10240 byte), un contratto non può essere distribuito affatto.
  Rendilo più piccolo.

### Dove va la tua passphrase {#where-your-passphrase-goes}

Studio funziona interamente nel tuo browser. Per un contratto grande invia la tua
passphrase **dal tuo browser direttamente al nodo Signum a cui è collegato il tuo
wallet**, che firma e trasmette la transazione. La passphrase:

- **non arriva mai all'host di Studio.** L'host serve soltanto i file di Studio; non
  vede, non riceve e non registra mai la tua passphrase né nient'altro di ciò che
  digiti;
- non viene salvata da nessuna parte e viene poi cancellata dalla memoria della
  pagina;
- arriva invece a quel nodo, perché è il nodo a firmare. Usa un nodo di cui ti fidi.

**Il modo più sicuro è un nodo tuo.** Esegui un nodo Signum sul tuo computer, punta
XT Wallet su di esso (come descritto per la [Sandbox](/it/guides/sandbox/#connect-xt-wallet-to-the-sandbox),
senza spuntare «test network» per la Mainnet) e distribuisci attraverso di esso: la
passphrase non lascia così mai la tua macchina.

:::danger
Inserire una passphrase in una qualsiasi pagina web è un rischio. Preferisci tenere i
contratti sotto gli 8 KiB, distribuisci i contratti grandi attraverso un nodo tuo e
usa un account dedicato che contenga solo ciò che serve alla distribuzione.
:::

## Mainnet {#mainnet}

La Mainnet usa SIGNA veri. Prima di distribuire lì:

- tutti i test passano e il linter non mostra avvisi;
- hai fatto girare il contratto nei suoi scenari nel simulatore;
- l'hai distribuito sulla **Testnet** e usato lì come lo useranno gli utenti reali;
- l'importo di attivazione copre il caso peggiore
  ([Scrivere il codice](/it/guides/writing-code/#size-the-activation-amount)).
