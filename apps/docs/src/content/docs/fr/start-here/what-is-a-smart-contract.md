---
title: Qu'est-ce qu'un contrat intelligent ?
description: Comptes, transactions, SIGNA et contrats intelligents, expliqués depuis zéro.
---

Cette page explique les quelques idées dont vous avez besoin avant de créer un contrat. Aucune
connaissance en programmation ni en blockchain n'est requise.

## Un registre partagé qui n'appartient à personne {#a-shared-record-that-nobody-owns}

**Signum** est une blockchain : un registre de qui possède quoi et de qui a envoyé quoi à qui,
tenu simultanément par de nombreux ordinateurs à travers le monde. Aucune entreprise ne l'exploite, et personne ne peut
modifier discrètement ce qui y a été écrit.

Le registre s'allonge par **blocs**. Environ toutes les quatre minutes, un nouveau bloc est ajouté,
contenant tout ce qui s'est passé depuis le précédent.

## Comptes et SIGNA {#accounts-and-signa}

Pour participer, vous avez besoin d'un **compte**. Un compte a un identifiant (une adresse comme
`S-…`) et un solde en **SIGNA**, la monnaie de Signum. Vous contrôlez votre compte grâce à une
**phrase secrète**, un ensemble de mots secrets. Quiconque connaît la phrase secrète contrôle le
compte ; elle n'a donc sa place ni sur un site web ni dans une conversation.

Un **portefeuille** conserve votre phrase secrète et signe en votre nom. SmartC Studio fonctionne avec
**XT Wallet**, une extension de navigateur.

## Transactions {#transactions}

Quand vous envoyez des SIGNA à quelqu'un, vous créez une **transaction** : de vous, vers lui, tel
montant. Une transaction peut aussi porter un **message**, un court texte ou un bloc de données.
Chaque transaction coûte de petits **frais**, qui vont au réseau.

## Contrats intelligents {#smart-contracts}

Un **contrat intelligent** est un programme qui vit sur la blockchain, dans un compte
qui lui est propre. Il a un solde, comme n'importe quel compte, mais personne ne détient sa phrase secrète. Seul son
code décide de ce qu'il fait.

Un contrat se réveille quand une transaction arrive. Il lit qui l'a envoyée, combien, et
ce que dit le message, fait ce que son code prescrit (retenir quelque chose, envoyer des SIGNA
quelque part) et se rendort. L'exécution du code coûte un peu de SIGNA, que
chaque transaction paie avec son **montant d'activation**.

Comme le code est sur la blockchain, chacun peut vérifier ce qu'un contrat fera,
et personne ne peut le modifier ensuite, pas même la personne qui l'a écrit. C'est ce
qui rend les contrats dignes de confiance, et pourquoi il est si important de tester avant de publier.

## Testnet et Mainnet {#testnet-and-mainnet}

Signum a deux réseaux :

- le **Mainnet**, où les SIGNA ont une valeur réelle ;
- le **Testnet**, une copie pour faire des essais, où les SIGNA sont gratuits et ne valent rien.

Vous créerez et testerez dans le Studio, déploierez sur le Testnet pour essayer votre contrat en conditions réelles,
et ne passerez au Mainnet qu'ensuite.

## Ce que sont SmartC et SmartC Studio {#what-smartc-and-smartc-studio-are}

Les contrats sur Signum s'écrivent en **SmartC**, un langage de programmation proche du C.
**SmartC Studio** est l'endroit où les écrire : il vérifie votre code, exécute des tests,
simule la blockchain pour que vous puissiez voir votre contrat fonctionner, et le publie quand
vous êtes prêt.

## Ensuite {#next}

Vous n'avez pas besoin de plus de théorie pour commencer. Essayez le
[démarrage rapide](/fr/quick-start/) : il parcourt un exemple terminé. Quand vous voulez
savoir pourquoi les contrats fonctionnent ainsi, lisez
[Concepts Signum et AT](/fr/start-here/concepts/).
