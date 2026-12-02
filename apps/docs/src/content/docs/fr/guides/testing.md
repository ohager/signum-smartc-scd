---
title: Tester
description: Écrivez et exécutez des tests unitaires pour votre contrat dans le Studio.
---

## À quoi cela sert {#what-this-is-for}

Prouver que votre contrat fait ce qu'il doit, avant qu'il ne détienne les SIGNA de qui que ce soit. Les tests
s'exécutent en une fraction de seconde, dans le navigateur, sans blockchain, et vous pouvez les
relancer après chaque modification.

## Comment cela fonctionne {#how-it-works}

Un fichier de test (`.test.ts`) se trouve à côté du contrat. Chaque test :

1. met en place un **scénario** : une liste de transactions, chacune avec une hauteur de bloc, un expéditeur
   et un montant (et éventuellement un message) ;
2. **charge** le contrat dans une blockchain simulée et **exécute** le scénario ;
3. **vérifie** le résultat : variables du contrat, entrées de map, transactions envoyées par le
   contrat.

Les tests s'écrivent en TypeScript, dans le style familier `describe` / `it` / `expect`
de [Vitest](https://vitest.dev), et utilisent le paquet
[`signum-smartc-testbed`](https://github.com/ohager/signum-smartc-testbed) pour
piloter le contrat. Le Studio les exécute lui-même ; il n'y a rien à installer.

## Écrire un test {#write-a-test}

**Ajouter un fichier → Test (.test.ts)** crée un fichier de départ. Si le dossier contient un contrat,
le fichier de départ l'importe déjà :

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

À savoir :

- **Importez le contrat comme texte** avec le suffixe `?raw` : `./tip-jar.smart.c?raw`.
  Vous pouvez aussi importer vos propres fichiers utilitaires `.ts` du même projet.
- **Les montants sont en planck** et écrits en `bigint` : `1_0000_0000n` vaut 1 SIGNA. Une
  transaction doit porter au moins le montant d'activation du contrat, sinon le contrat
  ne s'exécute pas.
- **Qui est qui :** le premier contrat que vous chargez reçoit l'identifiant de compte `1n`, et son
  créateur est `555n`, sauf si vous en passez un autre :
  `loadContract(code, { creator: 777n })`.
- **Messages :** passez un code de méthode et ses arguments avec
  `messageHex: asHexMessage([1n, 100n])` (importez `asHexMessage` depuis
  `signum-smartc-testbed`), ou du texte avec `messageText`.

### Vérifier le résultat {#checking-the-result}

| Appel                                        | Renvoie                                            |
| -------------------------------------------- | -------------------------------------------------- |
| `getContractMemoryValue("totalTips")`        | Une variable du contrat (champs de struct sous la forme `currentTx_amount`) |
| `getContractMapValue(key1, key2)`            | Une entrée de map, `0n` si elle n'est pas définie  |
| `getContractMapValues(key1)`                 | Toutes les entrées sous `key1`                     |
| `getTransactions()`                          | Toutes les transactions de la blockchain simulée   |
| `getTransactionsSentByContract(blockheight)` | Ce que le contrat a envoyé dans un bloc            |
| `getAccount(id)`                             | Un compte et son solde                             |
| `sendTransactionAndGetResponse([tx])`        | Envoie d'autres transactions, renvoie la réponse du contrat |

Les assertions disponibles sont `toBe`, `toEqual`, `toStrictEqual`, `toBeDefined`,
`toBeUndefined`, `toBeNull`, `toBeTruthy`, `toBeFalsy`, `toBeGreaterThan`,
`toBeLessThan`, `toContain`, `toHaveLength`, `toMatchObject` et `toThrow`, chacune
avec `.not`. Outre `describe` et `it` (ou `test`), il y a `.skip`, `.only`,
`it.todo` et les hooks `beforeAll` / `afterAll` / `beforeEach` / `afterEach`.

### Quoi tester {#what-to-test}

Pour chaque méthode de votre contrat, visez au moins :

1. le **cas nominal** : une entrée correcte donne l'état attendu ;
2. la **vérification des permissions** : quelqu'un qui n'a pas le droit de l'appeler ne change rien ;
3. les **entrées invalides** : valeurs nulles, négatives ou hors plage ;
4. les **cas limites** : bornes, erreurs d'un cran, solde vide.

Les tests du [Tip Jar](/fr/quick-start/#test) sont un petit exemple des points 1 et 2.

### Utiliser un fichier de scénario {#use-a-scenario-file}

Un test peut exécuter directement un scénario du simulateur : importez le fichier `.scenario.json` et transmettez ses transactions au testbed. Voir [Utiliser le même fichier dans un test](/fr/guides/simulating/#use-the-same-file-in-a-test).

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

## Exécuter les tests {#run-tests}

- **Exécuter** dans la barre d'outils exécute tout le fichier.
- Les icônes d'exécution dans la marge exécutent un seul test ou tous les tests d'un `describe`.
- Le panneau **Résultats** liste chaque test comme réussi, en échec, ignoré ou expiré. Une
  assertion en échec montre ce qui était attendu et ce qui a été reçu ; cliquez dessus pour aller à
  la ligne.
- Le rail de workflow affiche le résultat pour le projet : **✓ 3 réussis**, **1 en échec** ou
  **aucun test**.

### Exécuter tous les tests {#run-all-tests}

Cliquez sur **Tester** dans le rail de workflow pour ouvrir la page **Tests** du projet.
Elle exécute tous les fichiers de test du projet en une fois et liste chaque fichier
avec ses tests réussis et en échec ; un test en échec affiche son message. Cliquez sur
un test en échec pour ouvrir son fichier sur ce test, avec les résultats déjà dans
l'éditeur. **Tout exécuter** relance la suite, **Arrêter** interrompt une exécution. La
cellule **Tester** du rail affiche ensuite le bilan de tout le projet.

### Voir les valeurs {#see-the-values}

Après une exécution, le Studio affiche des valeurs à la fin des lignes du test : ce qu'une
variable contenait, ce qu'un appel a renvoyé. Cliquez sur une valeur pour l'inspecter dans le panneau
**Valeur**. Quand une ligne s'est exécutée plusieurs fois (dans une boucle ou une fonction utilitaire partagée), le panneau affiche
la dernière exécution.

### Parcourir pas à pas ce qu'un test a fait {#step-through-what-a-test-did}

Sélectionnez un test et cliquez sur **Simuler** : le simulateur rejoue les transactions que ce
test a envoyées, afin que vous puissiez parcourir le contrat ligne par ligne. Les assertions ne sont pas
réévaluées pendant le pas à pas. Voir [Simulation et débogage](/fr/guides/simulating/).

### Déboguer le code du test lui-même {#debug-the-test-code-itself}

Pour placer des points d'arrêt dans le code du **test** avec les DevTools de votre navigateur, cochez **Exécution de débogage
(DevTools)** et appuyez sur **Exécuter**. Ouvrez d'abord les DevTools ; ils ne peuvent pas s'attacher à une exécution
déjà lancée. Votre fichier de test apparaît dans le panneau Sources sous le chemin de son projet.
Dans ce mode, les tests s'exécutent dans la page elle-même, donc un contrat qui boucle indéfiniment fige
l'onglet.
