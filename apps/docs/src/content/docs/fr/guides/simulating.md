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

Un scénario est un fichier `.scenario.json` :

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

| Champ          | Signification                                                              |
| -------------- | -------------------------------------------------------------------------- |
| `creator`      | Le compte qui déploie le contrat                                           |
| `accounts`     | Les comptes et leurs soldes de départ, en planck (1 SIGNA = `1_0000_0000`) |
| `transactions` | Ce qui atteint le contrat : `block` (à partir de 1), `sender`, `amount`    |
| `message`      | Facultatif : un message texte                                              |
| `messageHex`   | Facultatif : un message binaire, comme un code de méthode (voir ci-dessous) |
| `txId`         | Facultatif : un identifiant de transaction fixe ; aléatoire s'il est omis  |

Les nombres s'écrivent sous forme de chaînes, et les séparateurs `_` sont autorisés. L'éditeur vérifie le
fichier pendant la saisie et ne simule pas un scénario qu'il ne peut pas lire ; **Simuler** dans la
barre d'outils de l'éditeur de scénarios l'exécute.

`messageHex` contient le message sous forme de nombres de 8 octets chacun, octet de poids faible
en premier : le code de méthode `1` s'écrit `0100000000000000`, la méthode `2` avec l'argument `100` s'écrit
`0200000000000000` suivi de `6400000000000000`. Dans les tests, `asHexMessage([2n, 100n])`
construit la même chaîne.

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
