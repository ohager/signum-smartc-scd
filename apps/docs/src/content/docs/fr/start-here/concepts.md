---
title: Concepts Signum et AT pour les développeurs
description: "Le modèle AT de Signum pour les développeurs : activation, frais, messages, maps et limites."
---

Les contrats intelligents Signum sont des **Automated Transactions (AT)**, des programmes pour la machine
virtuelle CIYAM AT. Si vous connaissez Ethereum, beaucoup de choses vous seront familières, et quelques-unes
fonctionnent très différemment. Cette page couvre ce qu'il faut savoir pour écrire des contrats qui fonctionnent
et ne gaspillent pas de SIGNA. Pour le langage SmartC lui-même, consultez le
[dépôt SmartC](https://github.com/deleterium/SmartC).

## Un contrat est un compte {#a-contract-is-an-account}

Un contrat déployé a son propre identifiant de compte et son propre solde. Il peut recevoir des SIGNA et
des jetons, les envoyer, et conserver un état. Personne ne détient sa phrase secrète : seul son code déplace
ses fonds. Une fois déployé, le code ne peut plus être modifié. Une nouvelle version signifie un nouveau
contrat.

## Les contrats s'exécutent sur des transactions, bloc par bloc {#contracts-run-on-transactions-block-by-block}

Un contrat ne fait rien de lui-même. Il s'exécute lorsque des transactions lui sont parvenues, dans le
bloc suivant (sur Signum, un bloc arrive environ toutes les quatre minutes). À ce moment-là,
plusieurs transactions peuvent attendre, donc un contrat les traite dans une boucle :

```c
while ((currentTx.txId = getNextTx()) != 0) {
    // read sender, amount and message of this transaction, then act on it
}
```

**Videz toujours toute la file.** Une transaction que vous sautez est toujours là à l'exécution suivante,
souvent face à un état modifié.

Dans le Studio : le [simulateur](/fr/guides/simulating/) rend les blocs explicites ; vous
forgez chacun d'eux avec **⛏ Bloc suivant**.

## Montant d'activation et frais {#activation-amount-and-fees}

L'exécution d'un contrat coûte des SIGNA, payés par **pas** :

- une instruction AT ordinaire coûte 1 pas, un appel à une fonction d'API intégrée
  (`getNextTx`, `getSender`, `sendAmount`, accès aux maps, …) coûte 10 pas ;
- un pas coûte 0,001 SIGNA ;
- une exécution peut compter au plus 100 000 pas.

Qui paie ? Chaque transaction vers le contrat doit porter au moins son
**montant d'activation** (`#program activationAmount`). Il couvre l'exécution ; le reste du
montant est ce que l'expéditeur envoie réellement. `getAmount(txId)` renvoie le montant
au-delà du montant d'activation.

Si une exécution a besoin de plus que ce que le contrat peut payer, elle s'arrête en cours de route et reprend dès que
de nouveaux SIGNA arrivent (le contrat est **gelé**). Dimensionnez donc le montant d'activation sur le
**pire cas** d'une seule transaction. L'[analyse du gas](/fr/guides/writing-code/#size-the-activation-amount) du Studio s'en charge,
et les appels d'API sont le principal levier pour rendre les contrats moins chers.

## Messages et codes de méthode {#messages-and-method-codes}

Il n'y a pas d'appels de fonction depuis l'extérieur. Une transaction porte un **message**, et le
contrat décide de ce qu'il signifie. Une page de message fait 32 octets, lus comme quatre nombres
de 64 bits :

```c
readMessage(currentTx.txId, 0, currentTx.message);   // page 0 → message[0..3]
switch (currentTx.message[0]) {                       // the method code
    case METHOD_DEPOSIT:  deposit(currentTx.message[1]); break;
    case METHOD_WITHDRAW: withdraw(); break;
    default:              /* refund or ignore unknown methods */ break;
}
```

Par convention, le premier nombre est le **code de méthode**, les autres sont des arguments.
Les messages plus longs s'étendent sur plusieurs pages (`readMessage(txId, 1, buffer)` et ainsi de suite).

Dans le Studio : les tests envoient des messages avec `asHexMessage([method, arg])`, les scénarios avec
`messageHex` ; voir [Tester](/fr/guides/testing/) et
[Simulation](/fr/guides/simulating/#write-a-scenario).

## État : variables et maps {#state-variables-and-maps}

Un contrat a deux sortes d'état :

- **Les variables** : des emplacements mémoire fixes (la pile de données), déclarés comme `long` (entier
  de 64 bits) ou `fixed` (virgule fixe de 64 bits à 8 décimales, pratique pour les montants en SIGNA).
- **Les maps** : un stockage clé/clé/valeur. `setMapValue(key1, key2, value)` et
  `getMapValue(key1, key2)` stockent et lisent des valeurs de 64 bits ; n'importe qui peut lire les
  maps d'un contrat depuis l'extérieur, et les autres contrats aussi. Les maps conviennent aux données
  par compte, comme les soldes : `key1` nomme le type d'entrée, `key2` est l'identifiant du compte.

Dans le Studio : le simulateur affiche les variables, l'inspecteur affiche les variables et les maps
des contrats déployés.

## Qui l'a envoyée ? Les permissions sont votre affaire {#who-sent-it-permissions-are-your-job}

Chaque transaction vous indique son expéditeur (`getSender`). Il n'existe pas de contrôle
d'accès intégré : si seul le propriétaire peut retirer des fonds, comparez vous-même l'expéditeur avec le propriétaire.
Le linter du Studio signale les handlers qui modifient l'état ou envoient des fonds sans vérifier
l'expéditeur.

## Erreurs : consigner, ne pas lever {#errors-record-dont-throw}

Un contrat ne peut pas annuler une transaction. Si une requête est invalide, ignorez-la, remboursez-la,
ou consignez un code d'erreur (par exemple dans une map, sous l'identifiant de la transaction) que l'expéditeur
pourra lire. Une erreur que le code ne gère pas, comme une division par zéro, tue définitivement
le contrat, et son solde est perdu. Une fonction `void catch()` s'exécute à la place
et peut arrêter le contrat en toute sécurité.

## Cycle de vie {#lifecycle}

| État         | Signification                                                                 |
| ------------ | ----------------------------------------------------------------------------- |
| **Terminé**  | `main()` a retourné ou `exit` a été exécuté ; la transaction suivante relance `main()` |
| **Arrêté**   | `sleep` ou `halt` a été exécuté ; l'exécution suivante reprend après (`sleep N` attend N blocs) |
| **Gelé**     | Solde insuffisant pour continuer ; reprend une fois approvisionné             |
| **Mort**     | Une erreur non gérée ; le contrat ne s'exécute plus jamais                    |

## Limites {#limits}

- **Taille :** au plus 10240 octets (10 Kio) de code compilé. Au-delà de 8 Kio, XT Wallet ne peut pas
  signer le déploiement ; voir [Contrats volumineux](/fr/guides/deploying/#large-contracts).
- **Types :** uniquement `long` et `fixed`. Pas de virgule flottante, pas de tas, pas de chaînes au-delà
  de l'empaquetage de 8 caractères au plus dans un nombre.
- **Pas de monde extérieur :** un contrat ne voit que la blockchain : transactions, blocs,
  comptes et autres contrats. Les données venues d'ailleurs doivent arriver par des transactions.
- **Pas de véritable aléatoire :** la fonction aléatoire est prévisible pour un attaquant
  déterminé ; ne fondez pas de résultats de valeur dessus.
- **Une exécution est bornée** par ses fonds et par le plafond de pas, évitez donc les boucles qui grandissent
  avec le nombre d'utilisateurs.

## Si vous venez de Solidity {#coming-from-solidity}

| Ethereum / Solidity             | Signum / SmartC                                                    |
| ------------------------------- | ------------------------------------------------------------------ |
| Appeler une fonction avec des arguments | Envoyer une transaction avec un message : code de méthode + jusqu'à 3 nombres par page |
| Gas payé par l'appelant, à chaque appel | Montant d'activation porté par chaque transaction          |
| S'exécute dans le même bloc     | S'exécute dans le bloc suivant, pour toutes les transactions en attente |
| `require` / `revert`            | Pas d'annulation : ignorer, rembourser ou consigner une erreur     |
| `mapping(address => uint)`      | `setMapValue(KEY, sender, value)`                                  |
| `msg.sender`, `msg.value`       | `getSender(txId)`, `getAmount(txId)`                               |
| Proxies évolutifs               | Pas de mise à niveau : déployer un nouveau contrat                 |

## Ensuite {#next}

- [Votre premier contrat en 15 minutes](/fr/quick-start/)
- [Écrire du code](/fr/guides/writing-code/) et [Tester](/fr/guides/testing/)
- [Documentation de Signum](https://docs.signum.network/signum) pour le réseau lui-même
