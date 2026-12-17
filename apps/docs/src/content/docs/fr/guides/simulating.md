---
title: Simulation et débogage
description: Parcourez votre contrat pas à pas sur une blockchain simulée avec des scénarios et des points d'arrêt — et inspectez des contrats déjà déployés.
---

## À quoi cela sert {#what-this-is-for}

Voir votre contrat fonctionner : l'exécuter bloc par bloc sur une blockchain fictive, s'arrêter à
n'importe quelle ligne, examiner chaque variable et voir ce qu'il envoie. Et, une fois déployé,
observer le vrai contrat sur la blockchain.

## Comment cela fonctionne {#how-it-works}

- Votre contrat s'exécute sur une **blockchain Signum inventée** dans le navigateur. Rien
  ne se passe sur le vrai réseau.
- Un **scénario** fournit les transactions qui le sollicitent : qui envoie quoi, dans quel
  bloc.
- **Les blocs n'existent que lorsque vous les forgez** ; c'est ce que fait **⛏ Bloc suivant**. Chaque
  bloc livre les transactions qui lui sont programmées, et le contrat s'exécute.
- Les **points d'arrêt** arrêtent le contrat à une ligne ; **Pas** avance d'une ligne de source.

## Ouvrir le simulateur {#open-the-simulator}

Cliquez sur **Simuler** dans le rail de workflow. Choisissez un scénario dans la liste **Scénario** en
haut. Un projet sans scénario propose deux entrées : **Créer le premier
scénario**, ou **Parcourir le scénario intégré par défaut**, une seule transaction
d'activation, ce qui suffit pour voir le contrat démarrer.

**+ Nouveau** crée un autre scénario pour ce contrat.

## Écrire un scénario {#write-a-scenario}

Un scénario est un fichier `.scenario.json`. Ses transactions utilisent le format propre au simulateur, donc le même fichier s'exécute aussi dans un test (voir plus bas).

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

| Champ          | Signification                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| `transactions` | Ce qui se passe : `blockheight` (à partir de 0), `sender`, `recipient`, `amount`                           |
| `messageArr`   | Facultatif : le message sous forme de nombres, p. ex. `["2", "100"]` pour la méthode 2 avec l'argument 100 |
| `messageText`  | Facultatif : un message texte                                                                              |
| `messageHex`   | Facultatif : le message en hexadécimal, 8 octets par nombre, octet de poids faible en premier              |
| `txid`         | Facultatif : un identifiant de transaction fixe ; aléatoire sinon                                          |
| `accounts`     | Facultatif : soldes de départ en planck (1 SIGNA = `1_0000_0000`), pour qu'aucun solde ne devienne négatif. Un `label` nomme le compte dans le tableau ; sans `balance`, il ne fait que le nommer |
| `creator`      | Facultatif : le compte qui déploie le contrat ; `555` sinon                                                |
| `contractId`   | Facultatif : l'identifiant du contrat (voir plus bas)                                                      |
| `initializers` | Facultatif : valeurs des defines `TESTBED_` du contrat, comme dans les tests                               |

Les nombres s'écrivent sous forme de chaînes, et les séparateurs `_` sont autorisés. L'éditeur vérifie le fichier pendant la saisie et ne simule pas un scénario qu'il ne peut pas lire ; **Simuler** dans la barre d'outils de l'éditeur de scénario l'exécute.

Le contrat reçoit l'identifiant de `contractId`, sinon le `recipient` commun à toutes les transactions, sinon `999`. Si les transactions vont à des destinataires différents, par exemple un paiement vers un autre compte, définissez `contractId`. Les fichiers dans l'ancien format (`"version": 2`, avec `block` à partir de 1) se chargent toujours.

`initializers` suivent les règles du testbed : un nombre JSON est un nombre, une chaîne est un texte d'au plus 8 caractères. Les identifiants de compte sont souvent trop grands pour un nombre JSON ; écrivez-les comme une chaîne terminée par `n`, par exemple `"12345678901234567890n"`.

### Le modifier sous forme de tableau {#edit-it-as-a-table}

L'éditeur de scénarios ouvre un scénario sous forme de tableau ; **JSON** dans sa barre d'outils affiche le fichier lui-même, **Tableau** y revient.

- Une ligne par transaction : bloc (compté à partir de 1, comme dans le simulateur), expéditeur, destinataire, montant en SIGNA, message et un **?** pour la description : survolez-le pour lire tout le texte, cliquez dessus pour le modifier.
- Le message s'affiche en pages de quatre nombres, comme le contrat le lit. Cliquez sur `dec` au-dessus d'une cellule pour l'afficher en `hex` ou en `text` ; ce que vous tapez est lu dans ce format. Le premier nombre affiche le nom de la méthode d'après les `#define` du contrat, et la flèche à côté choisit une méthode.
- Un `label` dans `accounts` nomme un compte partout où son id apparaît ; le creator et le contrat sont déjà nommés. Un compte avec un `label` et sans `balance` ne reçoit pas de solde de départ.
- Les lignes de commentaire `//` juste au-dessus d'une transaction sont sa description ; modifier la description réécrit ces lignes.
- Chaque modification est enregistrée aussitôt et ne touche que ce que vous avez changé : les commentaires, les espacements et l'écriture des nombres restent tels quels.

Le tableau lit du JSON avec commentaires. Un fichier qui utilise une autre syntaxe JSON5, comme des clés sans guillemets, s'ouvre dans la vue JSON. Un fichier dans l'ancien format (`"version": 2`) s'affiche en lecture seule ; **Convertir en v3** le réécrit dans le format actuel et garde ses commentaires.

### Utiliser le même fichier dans un test {#use-the-same-file-in-a-test}

Importez le scénario dans un test et transmettez ses transactions au testbed :

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

Le testbed numérote les contrats à partir de `1`, donc un scénario pour un test comme celui-ci envoie à `"recipient": "1"`. Avec `loadContract(code, { contractId: 999n })`, utilisez `"999"`.

## Exécuter et avancer pas à pas {#run-and-step}

| Commande               | Ce qu'elle fait                                                      |
| ---------------------- | -------------------------------------------------------------------- |
| **▶ Démarrer / Continuer** | Exécute jusqu'à un point d'arrêt ou jusqu'à la fin du tour       |
| **Pas**                | Avance d'une ligne de source                                         |
| **Pas d'instruction**  | Avance d'une instruction AT (dans la vue `asm`)                      |
| **⛏ Bloc suivant**     | Forge le bloc suivant et livre ses transactions                      |
| **⟳ Réinitialiser**    | Recommence le scénario depuis le début                               |

La barre d'outils affiche le bloc courant, l'état (**prêt**, **en cours**,
**arrêté**, **terminé** ou **erreur**), les pas effectués et la ligne courante. Quand un
tour est terminé, forgez le bloc suivant et appuyez de nouveau sur **▶ Démarrer** pour l'exécuter.

Basculez entre **source** et **asm** pour suivre le contrat en SmartC ou dans
l'assembleur AT compilé.

### Points d'arrêt {#breakpoints}

Cliquez sur un numéro de ligne pour placer ou retirer un point d'arrêt. Le panneau **Points d'arrêt** les
liste.

## Regarder à l'intérieur {#look-inside}

**État du contrat**, sur la droite, comporte ces onglets :

- **Variables** : chaque variable du contrat et sa valeur courante. Les champs de struct apparaissent
  sous la forme `struct_field`. **afficher les internes** ajoute les variables auxiliaires du compilateur.
- **Registres** : les registres AT A et B.
- **Maps** : les entrées de map du contrat, groupées par `key1`, chaque `key2` avec
  sa valeur. Elles incluent ce que le bloc en cours a déjà écrit ; une valeur modifiée
  par un pas clignote.
- **Surveiller** : uniquement les variables que vous choisissez.
- **Émises** : les transactions que le contrat a envoyées, avec le destinataire et le montant.

**État du registre** affiche la blockchain simulée : chaque compte avec son solde (y compris
le contrat et les frais payés) et chaque transaction jusqu'ici. Les paiements envoyés par le contrat
arrivent avec le bloc suivant.

Le bouton de détachement ouvre un **tableau de bord de débogage en direct** dans un onglet séparé, pratique sur un
second écran.

:::tip
Un test peut transmettre ses transactions au simulateur : sélectionnez le test dans l'éditeur de tests
et cliquez sur **Simuler**. Voir [Tester](/fr/guides/testing/#step-through-what-a-test-did).
:::

## Inspecter un contrat déployé {#inspect-a-deployed-contract}

Une fois un contrat sur la blockchain, l'**inspecteur** affiche son état en direct. Créez un projet
**Inspecter des contrats intelligents** (ou ajoutez un fichier de **liste de suivi d'inspection**) et
cliquez sur **Ajouter un contrat** : saisissez son identifiant et choisissez le réseau (Mainnet, Testnet, un
Testnet local, le nœud utilisé par votre portefeuille, ou un nœud personnalisé).

Pour chaque contrat, l'inspecteur affiche :

- **Aperçu** : nom, description, créateur, solde, état (en cours, arrêté,
  terminé, gelé ou mort), hash du code, bloc de création et activation minimale ;
- **Pile de données** : la mémoire brute, emplacement par emplacement, avec chaque interprétation d'une valeur ;
- **Maps** : les entrées de map du contrat, par `key1`.

Une **Label Map** (`.labels.json`) donne aux emplacements bruts leurs noms de variables et leurs formats.
Après un déploiement depuis le Studio, **Inspecter** dans le message de réussite ouvre le nouveau
contrat avec des étiquettes générées à partir de votre source.
