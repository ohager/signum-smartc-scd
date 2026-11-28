---
title: FAQ et dépannage
description: Réponses aux questions et aux problèmes courants.
---

## Projets et données {#projects-and-data}

### Où mes projets sont-ils stockés ? {#where-are-my-projects-stored}

Dans ce navigateur, sur cet ordinateur. Rien n'est téléversé tant que vous ne liez pas un projet à
GitHub ou ne déployez pas un contrat. Un autre navigateur, un autre ordinateur ou une fenêtre privée
ne verra pas vos projets. Voir [Projets et fichiers](/fr/guides/projects-and-files/).

### Comment sauvegarder un projet ? {#how-do-i-back-up-a-project}

Utilisez **Télécharger (zip)** sur le dossier du projet, ou gardez le projet synchronisé avec
[GitHub](/fr/guides/github-sync/). Pour restaurer, utilisez **Importer** sur la page d'accueil et
choisissez le ZIP.

### Mes projets ont disparu. {#my-projects-are-gone}

Effacer les données de site du navigateur (cookies et données de site, ou « effacer les données de navigation » pour
toute la période) les supprime, tout comme une fenêtre privée une fois fermée. Si vous avez un
ZIP ou un lien GitHub, importez-les de nouveau. Sauvegardez régulièrement : le Studio est en alpha.

## Écrire et compiler {#writing-and-compiling}

### Compiler est grisé. {#compile-is-greyed-out}

Le contrat comporte une erreur de compilation. La barre d'outils de l'éditeur affiche le message, et la ligne
est marquée en rouge. Corrigez-la et le bouton revient.

### Le compilateur accepte mon code, mais il y a des avertissements jaunes. {#the-compiler-accepts-my-code-but-there-are-yellow-warnings}

Ce sont des avertissements du lint : du code qui fonctionne mais présente un point faible connu. Survolez le marqueur
pour en voir la raison et une correction suggérée. Voir
[Écrire du code](/fr/guides/writing-code/#fix-lint-warnings).

### Quel doit être le montant d'activation ? {#what-should-the-activation-amount-be}

Au moins le coût de la transaction unique la plus coûteuse. L'analyse du gas avertit
quand il est trop bas et suggère une valeur. Voir
[Dimensionner le montant d'activation](/fr/guides/writing-code/#size-the-activation-amount).

## Tester et simuler {#testing-and-simulating}

### Mon test échoue avec des valeurs inattendues. {#my-test-fails-with-values-i-dont-expect}

Regardez les valeurs affichées en fin de chaque ligne après l'exécution, et cliquez dessus pour
les inspecter. Une cause fréquente : le montant de la transaction n'inclut pas le montant
d'activation, donc le contrat ne s'exécute jamais pour elle. Les montants sont en planck
(`1_0000_0000n` = 1 SIGNA).

### Le simulateur dit que le tour est terminé, mais rien ne se passe ensuite. {#the-simulator-says-the-round-is-over-but-nothing-more-happens}

Le contrat a traité le bloc en cours. Cliquez sur **⛏ Bloc suivant** pour forger le suivant,
puis sur **▶ Démarrer**. Les transactions n'arrivent qu'avec le bloc pour lequel elles sont programmées.

### Le contrat n'a pas encore envoyé son paiement. {#the-contract-hasnt-sent-its-payment-yet}

Les paiements qu'un contrat envoie arrivent avec le bloc suivant, aussi bien dans le simulateur que sur
la blockchain.

## Déployer {#deploying}

### Dois-je déployer sur le Testnet ou sur le Mainnet ? {#should-i-deploy-to-testnet-or-mainnet}

Toujours d'abord sur le Testnet. Les SIGNA du Testnet sont gratuits, et un contrat déployé ne peut pas être
modifié. Passez au Mainnet une fois le contrat testé et utilisé sur le Testnet.

### Le Studio dit qu'il attendait un autre réseau. {#the-studio-says-it-expected-another-network}

XT Wallet est connecté à un nœud d'un autre réseau que celui que vous avez choisi.
Changez de nœud dans XT Wallet, ou connectez-vous à l'autre réseau dans le Studio.

### Mon contrat est introuvable juste après le déploiement. {#my-contract-isnt-found-right-after-deploying}

Il existe dès que sa transaction est dans un bloc, généralement en quelques minutes. L'inspecteur
l'indique aussi, et **Réessayer** vérifie de nouveau.

### Mon contrat est trop volumineux pour être déployé. {#my-contract-is-too-large-to-deploy}

Au-delà de 10 Kio, un contrat ne peut pas être déployé ; réduisez-le. Entre 8 et 10 Kio, XT
Wallet ne peut pas le signer et le Studio a besoin de votre phrase secrète. Voir
[Contrats volumineux](/fr/guides/deploying/#large-contracts).

## Assistant IA {#ai-assistant}

### L'assistant ne se connecte pas. {#the-assistant-wont-connect}

Vérifiez que votre agent est lancé, que le port dans la boîte de dialogue de connexion correspond à celui
du relais, et qu'un seul onglet du Studio est connecté. La
[section de dépannage](/fr/guides/ai-assistant/#troubleshooting) du guide de l'assistant
couvre les messages d'erreur.

## Toujours bloqué ? {#still-stuck}

Signalez un problème ou posez votre question sur
[GitHub](https://github.com/ohager/signum-smartc-scd/issues).
