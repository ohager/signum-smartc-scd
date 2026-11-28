---
title: Glossaire
description: Les termes utilisés dans SmartC Studio et dans cette documentation.
---

**Assembleur** — La forme compilée d'un contrat, en instructions AT. Le fichier `.asm`.

**AT (Automated Transaction)** — Le nom donné par Signum à un contrat intelligent, et à la
machine virtuelle (CIYAM AT) qui l'exécute.

**Banc d'essai (testbed)** — La bibliothèque que les tests utilisent pour exécuter un contrat sur une blockchain simulée
(`signum-smartc-testbed`).

**Bloc** — Un lot de transactions ajouté à la blockchain, environ toutes les quatre minutes sur
Signum. Dans le simulateur, les blocs n'existent que lorsque vous les forgez.

**Compilation** — Transformer le code source SmartC en assembleur.

**Compte** — Une identité sur la blockchain avec un identifiant (`S-…`, sur le Testnet `TS-…`) et
un solde. Contrôlé par une phrase secrète ou, pour un contrat, par son code.

**Contrat** — Voir *contrat intelligent*.

**Contrat intelligent** — Un programme qui vit sur la blockchain dans un compte qui lui est propre
et s'exécute quand des transactions l'atteignent.

**Créateur** — Le compte qui a déployé un contrat.

**Déployer** — Publier un contrat sur la blockchain.

**Étape (pas)** — L'unité du coût d'exécution : 1 par instruction, 10 par appel d'API.

**Forger** — Produire un bloc. Dans le simulateur : **⛏ Bloc suivant**.

**Frais** — Ce qu'une transaction coûte à l'expéditeur, payé au réseau.

**Gas** — Nom informel du coût d'exécution d'un contrat, compté en pas.

**Hash du code** — Une empreinte du code compilé d'un contrat. Les contrats ayant le même
code ont le même hash du code.

**Inspecteur** — La partie du Studio qui affiche l'état en direct des contrats
déployés.

**Label Map** — Un fichier `.labels.json` qui nomme les emplacements mémoire et les clés de map d'un contrat
et leur donne des formats.

**Lint** — Vérifications automatiques des points faibles connus dans du code qui compile.

**Liste de suivi (watchlist)** — Un fichier `.inspect.json` listant les contrats déployés pour l'inspecteur.

**Mainnet** — Le réseau Signum où les SIGNA ont une valeur réelle.

**Map** — Le stockage clé/clé/valeur d'un contrat, lisible depuis l'extérieur.

**Message** — Des données jointes à une transaction. Pour les contrats, généralement un code de méthode et
des arguments.

**Code de méthode** — Le nombre au début d'un message qui indique au contrat ce qu'il doit
faire.

**Montant d'activation** — Le minimum qu'une transaction doit porter pour faire s'exécuter un contrat.
Il paie l'exécution du code. Défini avec `#program activationAmount`.

**Paramètre de déploiement** — Une valeur écrite dans la mémoire d'un contrat lors de son déploiement,
comme un propriétaire. Marquée dans la Label Map.

**Passphrase (phrase secrète)** — Les mots secrets qui contrôlent un compte.

**Pile de données** — La mémoire d'un contrat : ses variables, emplacement par emplacement.

**Planck** — La plus petite unité de SIGNA : 1 SIGNA = 100 000 000 planck.

**Point d'arrêt** — Une ligne où le simulateur s'arrête pour que vous puissiez examiner l'état du
contrat.

**Portefeuille** — Un logiciel qui conserve votre phrase secrète et signe les transactions. Le Studio
fonctionne avec XT Wallet.

**Registre** — L'enregistrement des comptes, des soldes et des transactions ; dans le simulateur, le
registre simulé.

**Scénario** — Une liste de transactions pour le simulateur (`.scenario.json`).

**SIGNA** — La monnaie de Signum.

**Signum** — La blockchain sur laquelle s'exécutent les contrats SmartC.

**Simulateur** — La partie du Studio qui exécute un contrat sur une blockchain fictive.

**SmartC** — Le langage proche du C dans lequel les contrats Signum sont écrits.

**Testnet** — Un réseau Signum pour faire des essais ; ses SIGNA sont gratuits et ne valent
rien.

**Tour (round)** — Une exécution d'un contrat, du réveil à la fin ou à l'arrêt. Aussi : un
lot de travail de l'assistant IA.

**Transaction** — Un transfert de SIGNA, de jetons ou d'un message d'un compte à un autre.
