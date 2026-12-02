---
title: Test
description: Scrivi ed esegui unit test per il tuo contratto in Studio.
---

## A cosa serve {#what-this-is-for}

Dimostrare che il tuo contratto fa ciò che deve, prima che custodisca i SIGNA di
qualcuno. I test girano in una frazione di secondo, dentro il browser, senza una
blockchain, e puoi rieseguirli dopo ogni modifica.

## Come funziona {#how-it-works}

Un file di test (`.test.ts`) sta accanto al contratto. Ogni test:

1. imposta uno **scenario**: un elenco di transazioni, ciascuna con un'altezza di
   blocco, un mittente e un importo (e, facoltativamente, un messaggio);
2. **carica** il contratto in una blockchain simulata ed **esegue** lo scenario;
3. **verifica** il risultato: le variabili del contratto, le voci delle map, le
   transazioni inviate dal contratto.

I test sono scritti in TypeScript con lo stile familiare `describe` / `it` / `expect`
di [Vitest](https://vitest.dev) e usano il pacchetto
[`signum-smartc-testbed`](https://github.com/ohager/signum-smartc-testbed) per
pilotare il contratto. Li esegue Studio stesso; non c'è nulla da installare.

## Scrivere un test {#write-a-test}

**Aggiungi file → Test (.test.ts)** crea un file di partenza. Se la cartella contiene
un contratto, il file di partenza lo importa già:

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { SimulatorTestbed, type TransactionObj } from "signum-smartc-testbed";
import ContractCode from "./my-contract.smart.c?raw";

// Transactions sent to the contract. Block 1 activates it.
const Scenario: TransactionObj[] = [
  { blockheight: 1, amount: 2_0000_0000n, sender: 10n, recipient: 1n },
];

describe("my-contract", () => {
  let testbed: SimulatorTestbed;

  beforeEach(() => {
    testbed = new SimulatorTestbed(Scenario).loadContract(ContractCode).runScenario();
  });

  it("activates", () => {
    expect(testbed.getTransactions().length).toBeGreaterThan(0);
  });
});
```

Cose da sapere:

- **Importa il contratto come testo** con il suffisso `?raw`: `./tip-jar.smart.c?raw`.
  Puoi importare anche i tuoi file di supporto `.ts` dello stesso progetto.
- **Gli importi sono in planck** e scritti come `bigint`: `1_0000_0000n` è 1 SIGNA. Una
  transazione deve portare almeno l'importo di attivazione del contratto, altrimenti
  il contratto non gira.
- **Chi è chi:** il primo contratto che carichi riceve l'ID account `1n` e il suo
  creatore è `555n`, a meno che tu non ne passi un altro:
  `loadContract(code, { creator: 777n })`.
- **Messaggi:** passa un codice metodo e i suoi argomenti con
  `messageHex: asHexMessage([1n, 100n])` (importa `asHexMessage` da
  `signum-smartc-testbed`), oppure un testo con `messageText`.

### Verificare il risultato {#checking-the-result}

| Chiamata                                     | Restituisce                                        |
| -------------------------------------------- | -------------------------------------------------- |
| `getContractMemoryValue("totalTips")`        | Una variabile del contratto (i campi delle struct come `currentTx_amount`) |
| `getContractMapValue(key1, key2)`            | Una voce di map, `0n` se non impostata             |
| `getContractMapValues(key1)`                 | Tutte le voci sotto `key1`                         |
| `getTransactions()`                          | Ogni transazione della blockchain simulata         |
| `getTransactionsSentByContract(blockheight)` | Ciò che il contratto ha inviato in un blocco       |
| `getAccount(id)`                             | Un account e il suo saldo                          |
| `sendTransactionAndGetResponse([tx])`        | Invia altre transazioni, restituisce la risposta del contratto |

Le asserzioni disponibili sono `toBe`, `toEqual`, `toStrictEqual`, `toBeDefined`,
`toBeUndefined`, `toBeNull`, `toBeTruthy`, `toBeFalsy`, `toBeGreaterThan`,
`toBeLessThan`, `toContain`, `toHaveLength`, `toMatchObject` e `toThrow`, ciascuna
con `.not`. Oltre a `describe` e `it` (o `test`) ci sono `.skip`, `.only`,
`it.todo` e gli hook `beforeAll` / `afterAll` / `beforeEach` / `afterEach`.

### Cosa testare {#what-to-test}

Per ogni metodo del tuo contratto, punta ad almeno questo:

1. il **percorso felice**: un input corretto produce lo stato atteso;
2. il **controllo dei permessi**: chi non può chiamarlo non cambia nulla;
3. **input non valido**: valori zero, negativi o fuori intervallo;
4. **casi limite**: soglie, errori di uno, un saldo vuoto.

I test del [Tip Jar](/it/quick-start/#test) sono un piccolo esempio dei punti 1 e 2.

### Usare un file di scenario {#use-a-scenario-file}

Un test può eseguire direttamente uno scenario del simulatore: importa il file `.scenario.json` e passa le sue transazioni al testbed. Vedi [Usare lo stesso file in un test](/it/guides/simulating/#use-the-same-file-in-a-test).

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

## Eseguire i test {#run-tests}

- **Esegui** nella barra degli strumenti esegue l'intero file.
- Le icone di esecuzione a margine eseguono un singolo test o tutti i test di un
  `describe`.
- Il pannello **Risultati** elenca ogni test come superato, fallito, saltato o scaduto.
  Un'asserzione fallita mostra ciò che era atteso e ciò che è stato ricevuto; fai clic
  su di essa per andare alla riga.
- La barra del flusso di lavoro mostra l'esito per il progetto: **✓ 3 superati**,
  **1 falliti** o **nessun test**.

### Eseguire tutti i test {#run-all-tests}

Fai clic su **Testa** nella barra del flusso di lavoro per aprire la pagina **Test** del
progetto. Esegue tutti i file di test del progetto in una volta e elenca ogni file con i
suoi test superati e falliti; un test fallito mostra il suo messaggio. Fai clic su un
test fallito per aprire il suo file proprio su quel test, con i risultati già
nell'editor. **Esegui tutti** riesegue la suite, **Ferma** interrompe un'esecuzione. La
cella **Testa** della barra mostra poi il bilancio dell'intero progetto.

### Vedere i valori {#see-the-values}

Dopo un'esecuzione, Studio mostra i valori alla fine delle righe del test: che cosa
conteneva una variabile, che cosa ha restituito una chiamata. Fai clic su un valore
per ispezionarlo nel pannello **Valore**. Quando una riga è stata eseguita più volte
(in un ciclo o in una funzione di supporto condivisa), il pannello mostra l'ultima
esecuzione.

### Eseguire passo passo ciò che ha fatto un test {#step-through-what-a-test-did}

Seleziona un test e fai clic su **Simula**: il simulatore riproduce le transazioni
inviate da questo test, così puoi scorrere il contratto riga per riga. Le asserzioni
non vengono rivalutate durante l'esecuzione passo passo. Vedi
[Simulazione e debug](/it/guides/simulating/).

### Fare il debug del codice del test stesso {#debug-the-test-code-itself}

Per impostare punti di interruzione nel codice del **test** con i DevTools del tuo
browser, spunta **Esecuzione di debug (DevTools)** e premi **Esegui**. Apri prima i
DevTools: non possono agganciarsi a un'esecuzione già avviata. Il tuo file di test
compare nel pannello Sources sotto il percorso del suo progetto. In questa modalità i
test girano nella pagina stessa, quindi un contratto che cicla all'infinito blocca la
scheda.
