---
title: Déployer
description: Déployez votre contrat sur le Testnet ou le Mainnet et regardez-le entrer en service.
---

## À quoi cela sert {#what-this-is-for}

Publier votre contrat sur la blockchain Signum afin que de vrais comptes puissent l'utiliser,
d'abord sur le Testnet pour l'essayer gratuitement, puis sur le Mainnet.

## Comment cela fonctionne {#how-it-works}

- **Déployer est une transaction.** Votre portefeuille signe une transaction qui transporte le
  contrat compilé. Une fois incluse dans un bloc, le contrat existe sur la blockchain
  avec son propre identifiant de compte.
- **Un contrat déployé ne peut être ni modifié ni supprimé.** Pour corriger un bogue, vous déployez un nouveau
  contrat. Testez à fond d'abord, et essayez-le toujours sur le Testnet.
- **Cela coûte des frais.** Les frais dépendent de la taille du contrat. La page de déploiement
  affiche le minimum.
- **Votre portefeuille signe, le Studio ne voit jamais vos clés.** Le Studio prépare la
  transaction et l'extension de navigateur XT Wallet vous demande de la confirmer.

## Connecter un portefeuille {#connect-a-wallet}

Cliquez sur **Connecter le portefeuille** en bas à gauche de la barre latérale et choisissez **Se connecter au
Testnet** ou **Se connecter au Mainnet**. XT Wallet doit être réglé sur un nœud du même
réseau ; sinon, le Studio indique quel réseau il attendait. Une fois connecté, la
barre latérale affiche votre compte et votre solde.

## Déployer {#deploy}

Ouvrez la page de déploiement avec **Déployer** dans le rail de workflow (ou **Déployer** dans l'éditeur
`.asm`). Elle compile le contrat et affiche :

1. **Récapitulatif du contrat** : la taille du code et les **frais minimaux** de déploiement.
2. **Déployer par référence** (voir ci-dessous) : choisissez **Déploiement complet** pour un nouveau contrat.
3. **Paramètres**, si le contrat en a (voir ci-dessous).
4. **Paramètres de déploiement** :
   - **Montant d'activation (SIGNA)** : repris de `#program activationAmount`.
   - **Frais de transaction (SIGNA)** : au moins le minimum affiché.
   - **Échéance (minutes)** : le temps dont le réseau dispose pour inclure la
     transaction, 1440 au plus.

Cliquez sur **Déployer le contrat**. Le Studio passe par **Préparation de la transaction**, **Confirmation
dans le portefeuille** (confirmez dans XT Wallet), **Diffusion** et **Déployé**. Le message
de réussite affiche l'identifiant de la transaction, un lien vers l'explorateur et **Inspecter**, qui ouvre
le nouveau contrat dans l'[inspecteur](/fr/guides/simulating/#inspect-a-deployed-contract).

Le contrat est actif dès que sa transaction est dans un bloc, généralement en quelques
minutes. L'étape **Déployer** du rail de workflow indique combien de déploiements de ce code
existent sur le réseau et combien sont les vôtres.

## Paramètres {#parameters}

Certains contrats prennent des valeurs au déploiement : un propriétaire, des frais, l'identifiant d'un autre
contrat. Elles sont écrites dans la pile de données du contrat lors de son déploiement, de sorte que
le même code peut être déployé plusieurs fois avec des réglages différents.

Pour faire d'une variable un paramètre de déploiement, marquez son emplacement comme paramètre dans la
**Label Map** du contrat (`param: true`). La page de déploiement affiche alors un champ pour chacun, dans le
format que donne la Label Map (un nombre, une adresse, un court texte de 8 octets au plus,
etc.), avec un aperçu de la pile de données résultante.

:::caution
Le code de niveau supérieur d'un contrat s'exécute à sa première activation et peut écraser un
paramètre. Le Studio vous avertit quand cela se produit (« Écrasé par la ligne … à la première
activation ») et vous demande de confirmer.
:::

## Déployer par référence {#deploy-by-reference}

Une fois le code d'un contrat sur la blockchain, d'autres instances du même code peuvent être
déployées **par référence** : seules les données sont envoyées, ce qui est bien moins cher. Le Studio
cherche les déploiements existants de ce code exact (connectez XT Wallet pour qu'il puisse interroger le
nœud) et les liste comme candidats. Choisissez **Par référence** et sélectionnez l'original.
Le montant d'activation et les pages mémoire proviennent de l'original.

## Contrats volumineux {#large-contracts}

- Jusqu'à **8 Kio**, un contrat est déployé via XT Wallet comme décrit ci-dessus.
- Entre **8 et 10 Kio**, XT Wallet ne peut pas le signer. Le Studio propose alors un
  **Déploiement d'un contrat volumineux** qui signe avec la phrase secrète de votre compte à la place.
- Au-delà de **10 Kio** (10240 octets), un contrat ne peut pas être déployé du tout. Réduisez-le.

### Où va votre phrase secrète {#where-your-passphrase-goes}

Le Studio s'exécute entièrement dans votre navigateur. Pour un contrat volumineux, il envoie votre
phrase secrète **de votre navigateur directement au nœud Signum auquel votre portefeuille est connecté**,
qui signe et diffuse la transaction. La phrase secrète :

- **n'atteint jamais l'hébergeur du Studio.** L'hébergeur ne fait que servir les fichiers du Studio ; il
  ne voit, ne reçoit ni ne consigne jamais votre phrase secrète ni rien d'autre de ce que vous saisissez ;
- n'est stockée nulle part, et est ensuite effacée de la mémoire de la page ;
- atteint bien ce nœud, puisque c'est lui qui signe. Utilisez un nœud de confiance.

**Le plus sûr est de disposer de votre propre nœud.** Lancez un nœud Signum sur votre propre ordinateur, faites-y pointer
XT Wallet (comme décrit pour la [Sandbox](/fr/guides/sandbox/#connect-xt-wallet-to-the-sandbox),
sans cocher « test network » pour le Mainnet), et déployez à travers lui : la phrase secrète
ne quitte alors jamais votre machine.

:::danger
Saisir une phrase secrète dans une page web quelconque présente un risque. Préférez garder les contrats sous
8 Kio, déployez les contrats volumineux via votre propre nœud, et utilisez un compte dédié
qui ne contient que ce dont le déploiement a besoin.
:::

## Mainnet {#mainnet}

Le Mainnet utilise de vrais SIGNA. Avant d'y déployer :

- tous les tests réussissent et le linter n'affiche aucun avertissement ;
- vous avez exécuté le contrat sur ses scénarios dans le simulateur ;
- vous l'avez déployé sur le **Testnet** et utilisé là-bas comme le feront de vrais utilisateurs ;
- le montant d'activation couvre le pire cas
  ([Écrire du code](/fr/guides/writing-code/#size-the-activation-amount)).
