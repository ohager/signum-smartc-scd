---
title: Votre premier contrat en 15 minutes
description: Écrivez, testez, simulez et déployez un contrat sur le Testnet avec SmartC Studio.
---

Dans ce démarrage rapide, vous menez un petit contrat terminé, le **Tip Jar**, à travers
les quatre étapes que suit tout contrat dans SmartC Studio : **écrire**, **tester**,
**simuler** et **déployer**. Vous n'avez pas besoin d'écrire de code vous-même ; le but est
de voir comment les pièces s'assemblent.

## Ce que vous allez construire {#what-youll-build}

Le Tip Jar est un contrat auquel tout le monde peut envoyer des SIGNA en guise de pourboire. Il retient
combien chaque expéditeur a donné et combien est arrivé au total. Le compte qui
l'a déployé, le **créateur**, peut récupérer les pourboires en lui envoyant un message.

## Ce dont vous avez besoin {#what-you-need}

- Un navigateur de bureau. SmartC Studio s'exécute entièrement dans le navigateur ; il n'y a rien à
  installer, et vos projets sont stockés dans ce navigateur.
- **Uniquement pour la dernière étape (Déployer) :** l'extension de navigateur XT Wallet avec un
  compte sur le **Testnet** et quelques SIGNA de test. Les SIGNA du Testnet sont gratuits et ne valent
  rien, vous ne pouvez donc pas y perdre d'argent réel. La
  [documentation de Signum](https://docs.signum.network/signum) explique comment configurer
  un portefeuille et un compte.

Vous pouvez réaliser les trois premières étapes sans aucun portefeuille.

## Écrire {#write}

1. Ouvrez [SmartC Studio](https://smartc-studio.signum-network.dev).
2. Cliquez sur **Nouveau projet**. Comme **Type de projet**, choisissez **Commencer avec un exemple (Tip
   Jar)**, donnez un nom d'au moins 4 caractères au projet et cliquez sur **Créer**.

   Le Studio crée quatre fichiers et ouvre le contrat, `tip-jar.smart.c` :

   | Fichier                 | Ce que c'est                                  |
   | ----------------------- | --------------------------------------------- |
   | `tip-jar.smart.c`       | Le contrat, écrit en SmartC                   |
   | `tip-jar.test.ts`       | Les tests unitaires du contrat                |
   | `tip-jar.scenario.json` | Une liste de transactions pour le simulateur  |
   | `README.md`             | Une courte description du projet              |

3. Lisez le contrat. Les commentaires expliquent chaque partie. Trois idées comptent
   le plus.

   **Chaque transaction exécute le contrat.** Le contrat demande un montant d'activation
   de 0,25 SIGNA. Chaque transaction qui lui est envoyée doit en porter au moins autant, ce qui
   paie l'exécution du code. Ce qui s'y ajoute est le pourboire :

   ```c
   #program activationAmount 0_2500_0000
   ```

   **Le contrat traite ses transactions une par une.** `main()` boucle jusqu'à ce qu'il ne reste plus
   de transaction. Une transaction avec un montant est enregistrée comme pourboire ; celle dont le
   message commence par `1` (`WITHDRAW`) est une demande de paiement :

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

   **Seul le créateur est payé.** `withdraw()` ignore tous les autres. Un contrat
   ne lève pas d'erreurs ; il ne fait simplement rien :

   ```c
   if (currentTx.sender != creator) {
       return;
   }
   ```

4. Survolez une fonction intégrée telle que `getNextTx` pour lire sa documentation.
   Les erreurs et les avertissements sont signalés dans l'éditeur pendant la saisie ; le Tip Jar n'en a aucun.
5. Cliquez sur **Compiler** (ou appuyez sur <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>, sur Mac
   <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>). Le Studio confirme par « Contrat intelligent
   compilé — fichier assembleur créé ! » et écrit `tip-jar.asm` à côté du contrat.
   C'est le code qui s'exécutera sur la blockchain.

En haut à droite, vous voyez le rail de workflow : **Écrire ✓ compile**, puis **Tester**,
**Simuler** et **Déployer**. Il indique où en est votre projet, et vous pouvez cliquer sur
chaque étape pour y aller.

## Tester {#test}

Les tests vérifient que le contrat fait ce qu'il doit, en une fraction de seconde et
sans blockchain.

1. Cliquez sur **Tester** dans le rail de workflow. La page **Tests** s'ouvre et
   exécute les tests du projet. Les trois tests réussissent :
   - _records each tip per sender and in total_
   - _pays the unpaid tips to the creator on withdraw_
   - _ignores a withdraw from anyone but the creator_

   Le rail affiche maintenant **Tester ✓ 3 réussis**.

2. Cliquez sur `tip-jar.test.ts` pour l'ouvrir.

3. Regardez le premier test. Il envoie des transactions à un contrat fraîchement déployé, puis
   vérifie le résultat :

   ```ts
   it("records each tip per sender and in total", () => {
     const testbed = run([tip(1, ALICE, 2n), tip(2, BOB, 1n), tip(3, ALICE, 5n)]);

     expect(testbed.getContractMapValue(TIPS_BY_SENDER, ALICE)).toBe(7n * SIGNA);
     expect(testbed.getContractMapValue(TIPS_BY_SENDER, BOB)).toBe(1n * SIGNA);
     expect(testbed.getContractMemoryValue("totalTips")).toBe(8n * SIGNA);
   });
   ```

   Alice donne 2 puis 5 SIGNA, Bob donne 1 : le total d'Alice est de 7, la cagnotte contient 8.

4. **Essayez de le casser.** Remplacez `7n * SIGNA` par `6n * SIGNA` et cliquez de nouveau sur **Exécuter**.
   Le test échoue et affiche la valeur que le contrat contient réellement. Remettez l'ancienne valeur.

:::tip
Après une exécution, le Studio affiche les valeurs du contrat à côté du code du test
(« valeurs de : … »). C'est souvent le moyen le plus rapide de voir ce qui a mal tourné.
:::

## Simuler {#simulate}

Le simulateur exécute le contrat sur une blockchain fictive, bloc par bloc, pour que vous puissiez
le voir fonctionner.

1. Cliquez sur **Simuler** dans le rail de workflow. Le scénario `tip-jar.scenario.json` est
   déjà sélectionné. Il contient quatre transactions : Alice (compte 1001) donne
   2 SIGNA dans le bloc 1, Bob (1002) 1 SIGNA dans le bloc 2, Alice 5 SIGNA dans le bloc 3, et dans le
   bloc 4 le créateur (555) envoie le message de retrait.
2. Cliquez sur **▶ Démarrer**. Le contrat traite les transactions du bloc 1 jusqu'à la fin du
   tour ; l'état affiche **terminé**.
3. Ouvrez **État du contrat → Variables** à droite. `totalTips` et `unpaidTips`
   affichent maintenant le premier pourboire d'Alice : `200000000`, soit 2 SIGNA en planck, la plus petite
   unité (1 SIGNA = 1_0000_0000).
4. Cliquez sur **⛏ Bloc suivant** pour forger le bloc 2, puis sur **▶ Démarrer** pour l'exécuter. Faites de même
   pour les blocs 3 et 4, et observez les variables après chaque bloc.
5. Vérifiez le résultat : `totalTips` vaut `800000000` (8 SIGNA) et `unpaidTips` vaut `0`,
   car le créateur a récupéré les pourboires dans le bloc 4.
   L'onglet **Maps** affiche la map `TIPS_BY_SENDER` (`key1 1`) : Alice (1001) a
   donné `700000000` au total, Bob (1002) `100000000`.
6. Cliquez encore une fois sur **⛏ Bloc suivant** et ouvrez **État du registre** : le paiement envoyé par
   le contrat arrive avec ce bloc. Le compte du créateur (555) est parti de
   100 SIGNA, a payé 0,25 SIGNA pour la demande de retrait et a reçu les 8 SIGNA de
   pourboires ; il détient donc maintenant 107,75 SIGNA (`10775000000` planck).

Pour vous arrêter à une ligne précise, cliquez sur son numéro de ligne pour placer un point d'arrêt, et utilisez
**Pas** pour parcourir le code une instruction à la fois. **⟳ Réinitialiser** recommence depuis le début.

## Déployer {#deploy}

Déployer publie le contrat sur la blockchain Signum. **Un contrat déployé
ne peut pas être modifié**, alors déployez toujours d'abord sur le Testnet.

1. Cliquez sur **Connecter le portefeuille** en bas à gauche et choisissez **Se connecter au Testnet**.
   Confirmez la connexion dans XT Wallet, qui doit être réglé sur un nœud Testnet.
2. Cliquez sur **Déployer** dans le rail de workflow. La page de déploiement affiche un **Récapitulatif
   du contrat** : la taille du code et les frais minimaux de déploiement.
3. Sous **Paramètres de déploiement**, laissez les valeurs telles quelles : le montant d'activation
   vient du contrat (0,25 SIGNA), et les frais de transaction sont le minimum
   nécessaire.
4. Cliquez sur **Déployer le contrat** et confirmez la transaction dans XT Wallet.
5. Le Studio indique **Déploiement réussi !** avec l'identifiant de la transaction. La flèche
   à côté ouvre la transaction dans l'explorateur du Testnet ; **Inspecter** ouvre le
   contrat dans l'inspecteur du Studio. Le contrat est actif dès que la transaction
   est incluse dans un bloc, généralement en quelques minutes.

Pour l'essayer, envoyez un pourboire à votre contrat depuis XT Wallet : n'importe quel montant supérieur à 0,25 SIGNA.

:::caution
Le Mainnet utilise de vrais SIGNA. N'y déployez qu'après avoir testé le contrat
à fond, y compris sur le Testnet.
:::

## Résultat {#result}

Vous avez mené un contrat à travers les quatre étapes : vous l'avez lu et compilé, prouvé son
comportement avec des tests, regardé son exécution bloc par bloc dans le simulateur, et déployé
sur le Testnet.

## Ensuite {#next}

- [Concepts Signum et AT pour les développeurs](/fr/start-here/concepts/) : ce que sont vraiment l'activation,
  les frais, les messages et les maps.
- [Écrire du code](/fr/guides/writing-code/) : l'éditeur, la compilation, le lint et l'analyse
  du gas.
- [Tester](/fr/guides/testing/) : écrire vos propres tests.
- [Simulation et débogage](/fr/guides/simulating/) : scénarios, points d'arrêt et
  inspecteur.
- [Déployer](/fr/guides/deploying/) : paramètres, déploiement par référence et contrats
  volumineux.
