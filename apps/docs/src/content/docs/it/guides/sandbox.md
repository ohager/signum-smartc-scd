---
title: Signum Sandbox
description: "Esegui una vera blockchain Signum sul tuo computer: distribuisci e chiama contratti gratis, con i blocchi a richiesta."
---

## A cosa serve {#what-this-is-for}

La [Signum Sandbox](https://github.com/signum-network/signum-sandbox) è un nodo Signum
completo che gira sul tuo computer, su una blockchain privata tutta sua. Niente di ciò
che contiene ha valore, quindi puoi distribuire, chiamare e rompere contratti quante
volte vuoi, e sei tu a decidere quando viene creato il blocco successivo.

Usala tra il simulatore e la Testnet:

| | Simulatore | Sandbox | Testnet |
|---|---|---|---|
| Gira | in Studio | sul tuo computer | sulla rete di test pubblica |
| Blocchi | un clic per blocco | un clic per blocco, oppure automatici | circa ogni 4 minuti |
| SIGNA | inventati nello scenario | forgiati da te, quanti ne servono | da un faucet |
| È un nodo reale | no | sì: transazioni reali, API reali | sì |

Il simulatore è il posto dove percorrere il codice passo passo. La Sandbox è il posto
dove verificare che il contratto si comporti bene su un nodo reale, con transazioni
reali, un wallet reale e il vero flusso di distribuzione, senza aspettare i blocchi né
chiedere SIGNA a un faucet.

## Come funziona {#how-it-works}

- **Una rete simulata.** Il nodo della Sandbox chiama la sua rete `Signum-LOCAL-MOCK` e
  non parla con nessun altro nodo. La sua blockchain vive solo sul tuo computer.
- **I blocchi li forgi tu.** La console della Sandbox ha un pulsante **Forge** che crea
  subito il blocco successivo e un interruttore **auto** che continua a forgiare a
  intervalli. Ogni blocco paga 10.000 SIGNA a chi lo forgia: è così che i tuoi account
  ricevono fondi.
- **Studio la vede come un nodo testnet.** Risponde su `http://localhost:6876`,
  l'indirizzo che l'inspector di Studio chiama **Testnet locale**. Il tuo wallet vi si
  collega come a qualsiasi altro nodo.

## Installarla e avviarla {#install-and-start-it}

Su macOS e Linux:

```bash
curl -fsSL https://github.com/signum-network/signum-sandbox/releases/latest/download/install.sh | sh
```

Su Windows, in PowerShell:

```powershell
irm https://github.com/signum-network/signum-sandbox/releases/latest/download/install.ps1 | iex
```

Poi avviala:

```bash
signum-sandbox
```

Risponde con `Sandbox started successfully — open http://localhost:6876/`. Apri quell'
indirizzo per raggiungere l'interfaccia e la console della Sandbox. Porta con sé il
proprio Java e non richiede diritti di amministratore.

| Comando | Fa |
|---|---|
| `signum-sandbox` | avvia la blockchain in background |
| `signum-sandbox stop` | la ferma |
| `signum-sandbox status` | mostra la versione e ciò che dice il nodo |
| `signum-sandbox reset` | elimina la blockchain e riparte da vuoto |
| `signum-sandbox update` | passa alla release più recente |

Il nodo continua a girare quando chiudi il terminale, ma non oltre un logout o un
riavvio; dopo uno dei due esegui di nuovo `signum-sandbox`. Il
[README della Sandbox](https://github.com/signum-network/signum-sandbox#readme) ha i
dettagli.

## Creare un account con dei fondi {#make-an-account-with-funds}

1. Nella console della Sandbox apri **Accounts** e fai clic su **Create account**. La
   Sandbox mostra la passphrase del nuovo account.
2. Scegli l'account come forgiatore e fai clic su **Forge**. La ricompensa del blocco
   lo rende ricco.

:::caution
Le passphrase della Sandbox sono conservate in chiaro nel tuo browser, di proposito:
non proteggono nulla. Non usare mai un account della Sandbox, né la sua passphrase,
altrove e non portare mai una passphrase reale nella Sandbox.
:::

## Collegare XT Wallet alla Sandbox {#connect-xt-wallet-to-the-sandbox}

Studio distribuisce tramite [XT Wallet](/it/guides/deploying/#connect-a-wallet), quindi
XT deve conoscere il nodo della Sandbox:

1. In XT Wallet apri **Settings** → **Networks**.
2. In **Add Network Node** inserisci un **Name** (per esempio `Sandbox`), il
   **Network Node URL** `http://localhost:6876` e spunta **It's a test network**.
3. Seleziona il nuovo nodo come rete di XT.
4. Importa l'account della Sandbox in XT con **Import Account** e la sua passphrase.

Poiché il nodo è segnato come rete di test, Studio lo tratta come Testnet: fai clic su
**Connetti wallet** → **Connetti alla Testnet** in Studio e la barra laterale mostra
l'account della Sandbox e il suo saldo.

:::tip
La prima volta che Studio comunica con `localhost`, il browser potrebbe chiederti se
Studio può raggiungere i dispositivi della tua rete locale. Consenti, altrimenti
Studio non può vedere la Sandbox.
:::

## Distribuire sulla Sandbox {#deploy-to-the-sandbox}

Distribuisci esattamente come descritto in [Distribuzione](/it/guides/deploying/#deploy): la
pagina di distribuzione usa il nodo a cui è collegato il tuo wallet, che ora è la
Sandbox.

Dopo **Trasmissione**, la transazione di distribuzione aspetta un blocco. Sulla
Sandbox quel blocco arriva quando lo crei tu: fai clic su **Forge** nella console della
Sandbox (oppure attiva **auto**). Il contratto compare allora nella scheda
**Contracts** della console e il passaggio **Distribuisci** della barra del flusso di
lavoro conta la distribuzione.

## Osservare il contratto {#watch-the-contract}

Due posti mostrano un contratto sulla Sandbox:

- **L'inspector di Studio.** Fai clic su **Ispeziona** nel messaggio di successo della
  distribuzione, oppure aggiungi il contratto a una watchlist con la rete **Testnet
  locale**. Ottieni la Label Map, così lo stack dei dati mostra i nomi delle tue
  variabili. Vedi
  [Ispezionare un contratto distribuito](/it/guides/simulating/#inspect-a-deployed-contract).
- **La scheda Contracts della Sandbox.** Aprici un contratto per vederne memoria, map e
  attività, aggiornate a ogni blocco.

Un contratto gira solo quando gli arriva una transazione con almeno il suo importo di
attivazione, e solo quando viene forgiato un blocco. Quindi, dopo avergli inviato
qualcosa, forgia un blocco, poi un altro, e guarda di nuovo.

## Chiamare il contratto {#call-the-contract}

Il pannello **Send** della Sandbox può inviare a un contratto il suo importo di
attivazione più gli argomenti, senza scrivere alcun codice. Vedi
[Chiamare i contratti](/it/guides/calling-contracts/#from-the-sandbox).

## Ricominciare da capo {#start-over}

`signum-sandbox reset` elimina la blockchain: i saldi degli account, i contratti e le
transazioni spariscono e il successivo avvio parte da una blockchain vuota. Le
passphrase degli account restano nel tuo browser e in XT, quindi forgia un blocco per
finanziarli di nuovo.
