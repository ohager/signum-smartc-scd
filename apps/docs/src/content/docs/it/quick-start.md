---
title: Il tuo primo contratto in 15 minuti
description: Scrivi, testa, simula e distribuisci un contratto sulla Testnet con SmartC Studio.
---

In questa guida rapida prendi un piccolo contratto già pronto, il **Tip Jar**, e lo
porti attraverso i quattro passaggi che ogni contratto percorre in SmartC Studio:
**scrivere**, **testare**, **simulare** e **distribuire**. Non devi scrivere codice
tu stesso; lo scopo è vedere come si incastrano i pezzi.

## Cosa creerai {#what-youll-build}

Il Tip Jar è un contratto a cui chiunque può inviare SIGNA come mancia. Ricorda quanto
ha lasciato ciascun mittente e quanto è arrivato in totale. L'account che lo ha
distribuito, il **creatore**, può ritirare le mance inviandogli un messaggio.

## Cosa ti serve {#what-you-need}

- Un browser desktop. SmartC Studio funziona interamente nel browser; non c'è nulla da
  installare e i tuoi progetti sono salvati in questo browser.
- **Solo per l'ultimo passaggio (Distribuisci):** l'estensione per browser XT Wallet
  con un account sulla **Testnet** e qualche SIGNA di prova. I SIGNA della Testnet
  sono gratuiti e non valgono nulla, quindi non puoi perdere denaro vero. La
  [documentazione di Signum](https://docs.signum.network/signum) spiega come
  configurare un wallet e un account.

I primi tre passaggi puoi farli anche senza alcun wallet.

## Scrivere {#write}

1. Apri [SmartC Studio](https://smartc-studio.signum-network.dev).
2. Fai clic su **Nuovo progetto**. Come **Tipo di progetto** scegli **Inizia con un
   esempio (Tip Jar)**, dai al progetto un nome di almeno 4 caratteri e fai clic su
   **Crea**.

   Studio crea quattro file e apre il contratto, `tip-jar.smart.c`:

   | File                    | Che cos'è                                  |
   | ----------------------- | ------------------------------------------ |
   | `tip-jar.smart.c`       | Il contratto, scritto in SmartC            |
   | `tip-jar.test.ts`       | Unit test per il contratto                 |
   | `tip-jar.scenario.json` | Un elenco di transazioni per il simulatore |
   | `README.md`             | Una breve descrizione del progetto         |

3. Leggi il contratto. I commenti spiegano ogni parte. Tre idee contano più di tutte.

   **Ogni transazione esegue il contratto.** Il contratto richiede un importo di
   attivazione di 0,25 SIGNA. Ogni transazione che gli viene inviata deve portare
   almeno quell'importo, che paga l'esecuzione del codice. Ciò che arriva in più è la
   mancia:

   ```c
   #program activationAmount 0_2500_0000
   ```

   **Il contratto gestisce le sue transazioni una per una.** `main()` cicla finché non
   resta nessuna transazione. Una transazione con un importo viene registrata come
   mancia; una il cui messaggio inizia con `1` (`WITHDRAW`) è una richiesta di
   pagamento:

   ```c
   while ((currentTx.txId = getNextTx()) != 0) {
       currentTx.sender = getSender(currentTx.txId);
       currentTx.amount = getAmount(currentTx.txId);
       readMessage(currentTx.txId, 0, currentTx.message);

       if (currentTx.amount > 0) {
           recordTip();
       }
       if (currentTx.message[0] == WITHDRAW) {
           withdraw();
       }
   }
   ```

   **Solo il creatore viene pagato.** `withdraw()` ignora chiunque altro. Un contratto
   non lancia errori; semplicemente non fa nulla:

   ```c
   if (currentTx.sender != creator) {
       return;
   }
   ```

4. Passa il mouse su una funzione integrata come `getNextTx` per leggerne la
   documentazione. Errori e avvisi vengono segnalati nell'editor mentre scrivi; il Tip
   Jar non ne ha.
5. Fai clic su **Compila** (oppure premi <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>,
   su Mac <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>). Studio conferma con «Smart contract
   compilato — file assembly creato!» e scrive `tip-jar.asm` accanto al contratto.
   Quello è il codice che girerà sulla blockchain.

In alto a destra vedrai la barra del flusso di lavoro: **Scrivi ✓ compila**, poi
**Testa**, **Simula** e **Distribuisci**. Mostra a che punto è il tuo progetto e puoi
fare clic su ogni passaggio per andarci.

## Testare {#test}

I test verificano che il contratto faccia ciò che deve, in una frazione di secondo e
senza una blockchain.

1. Fai clic su **Testa** nella barra del flusso di lavoro. Si apre la pagina **Test**
   ed esegue i test del progetto. Tutti e tre i test passano:
   - _records each tip per sender and in total_
   - _pays the unpaid tips to the creator on withdraw_
   - _ignores a withdraw from anyone but the creator_

   La barra ora mostra **Testa ✓ 3 superati**.

2. Fai clic su `tip-jar.test.ts` per aprirlo.

3. Guarda il primo test. Invia transazioni a un contratto appena distribuito e poi
   controlla il risultato:

   ```ts
   it("records each tip per sender and in total", () => {
     const testbed = run([tip(1, ALICE, 2n), tip(2, BOB, 1n), tip(3, ALICE, 5n)]);

     expect(testbed.getContractMapValue(TIPS_BY_SENDER, ALICE)).toBe(7n * SIGNA);
     expect(testbed.getContractMapValue(TIPS_BY_SENDER, BOB)).toBe(1n * SIGNA);
     expect(testbed.getContractMemoryValue("totalTips")).toBe(8n * SIGNA);
   });
   ```

   Alice lascia 2 e poi 5 SIGNA, Bob ne lascia 1: il totale di Alice è 7, il barattolo
   ne contiene 8.

4. **Prova a romperlo.** Cambia `7n * SIGNA` in `6n * SIGNA` e fai di nuovo clic su
   **Esegui**. Il test fallisce e mostra il valore che il contratto contiene davvero.
   Rimetti tutto com'era.

:::tip
Dopo un'esecuzione, Studio mostra i valori del contratto accanto al codice del test
(«valori da: …»). Spesso è il modo più rapido per capire che cosa è andato storto.
:::

## Simulare {#simulate}

Il simulatore esegue il contratto su una blockchain finta, blocco dopo blocco, così
puoi vederlo al lavoro.

1. Fai clic su **Simula** nella barra del flusso di lavoro. Lo scenario
   `tip-jar.scenario.json` è già selezionato. Contiene quattro transazioni: Alice
   (account 1001) lascia 2 SIGNA nel blocco 1, Bob (1002) 1 SIGNA nel blocco 2, Alice
   5 SIGNA nel blocco 3 e nel blocco 4 il creatore (555) invia il messaggio di
   prelievo.
2. Fai clic su **▶ Avvia**. Il contratto gestisce le transazioni del blocco 1 fino
   alla fine del round; lo stato indica **terminato**.
3. Apri **Stato del contratto → Variabili** a destra. `totalTips` e `unpaidTips`
   mostrano ora la prima mancia di Alice: `200000000`, cioè 2 SIGNA in planck, la
   più piccola unità (1 SIGNA = 1_0000_0000).
4. Fai clic su **⛏ Blocco successivo** per forgiare il blocco 2, poi su **▶ Avvia**
   per eseguirlo. Fai lo stesso per i blocchi 3 e 4 e osserva le variabili dopo ogni
   blocco.
5. Controlla il risultato: `totalTips` è `800000000` (8 SIGNA) e `unpaidTips` è `0`,
   perché il creatore ha ritirato le mance nel blocco 4.
   La scheda **Map** mostra la map `TIPS_BY_SENDER` (`key1 1`): Alice (1001) ha dato
   `700000000` in totale, Bob (1002) `100000000`.
6. Fai ancora una volta clic su **⛏ Blocco successivo** e apri **Stato del registro**:
   il pagamento inviato dal contratto arriva con questo blocco. L'account del creatore
   (555) era partito da 100 SIGNA, ne ha pagati 0,25 per la richiesta di prelievo e ha
   ricevuto gli 8 SIGNA di mance, quindi ora ne ha 107,75 (`10775000000` planck).

Per fermarti a una riga precisa, fai clic sul suo numero di riga per impostare un
punto di interruzione e usa **Passo** per scorrere il codice un'istruzione alla volta.
**⟳ Reimposta** ricomincia da capo.

## Distribuire {#deploy}

Distribuire pubblica il contratto sulla blockchain Signum. **Un contratto distribuito
non può essere modificato**, quindi distribuisci sempre prima sulla Testnet.

1. Fai clic su **Connetti wallet** in basso a sinistra e scegli **Connetti alla
   Testnet**. Conferma la connessione in XT Wallet, che deve essere impostato su un
   nodo Testnet.
2. Fai clic su **Distribuisci** nella barra del flusso di lavoro. La pagina di
   distribuzione mostra un **Riepilogo del contratto**: la dimensione del codice e la
   commissione minima per distribuire.
3. In **Impostazioni di distribuzione** lascia i valori così come sono: l'importo di
   attivazione viene dal contratto (0,25 SIGNA) e la commissione della transazione è
   il minimo necessario.
4. Fai clic su **Distribuisci contratto** e conferma la transazione in XT Wallet.
5. Studio segnala **Distribuzione riuscita!** con l'ID della transazione. La freccia
   accanto apre la transazione nell'explorer della Testnet; **Ispeziona** apre il
   contratto nell'inspector di Studio. Il contratto diventa attivo quando la
   transazione è inclusa in un blocco, di solito entro pochi minuti.

Per provarlo, invia una mancia al tuo contratto da XT Wallet: qualsiasi importo
superiore a 0,25 SIGNA.

:::caution
La Mainnet usa SIGNA veri. Distribuisci lì solo dopo aver testato a fondo il
contratto, anche sulla Testnet.
:::

## Risultato {#result}

Hai portato un contratto attraverso tutti e quattro i passaggi: lo hai letto e
compilato, ne hai dimostrato il comportamento con i test, lo hai visto girare blocco
dopo blocco nel simulatore e lo hai distribuito sulla Testnet.

## Avanti {#next}

- [Concetti di Signum e AT per sviluppatori](/it/start-here/concepts/): che cosa sono
  davvero attivazione, commissioni, messaggi e map.
- [Scrivere il codice](/it/guides/writing-code/): l'editor, la compilazione, il linting
  e l'analisi del gas.
- [Test](/it/guides/testing/): scrivere i tuoi test.
- [Simulazione e debug](/it/guides/simulating/): scenari, punti di interruzione e
  inspector.
- [Distribuzione](/it/guides/deploying/): parametri, distribuzione per riferimento e
  contratti grandi.
