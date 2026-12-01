---
title: Écrire du code
description: "L'éditeur SmartC : compilation, lint, analyse du gas et documentation au survol."
---

## À quoi cela sert {#what-this-is-for}

Écrire et vérifier votre contrat : l'éditeur SmartC vous aide pendant la saisie,
compile le contrat en code qui s'exécute sur la blockchain, et vous avertit des
erreurs courantes et du risque de manquer de gas, avant même tout déploiement.

## Comment cela fonctionne {#how-it-works}

Vous écrivez le contrat en **SmartC**, un dialecte du C pour les contrats intelligents Signum. La
blockchain n'exécute pas SmartC elle-même ; elle exécute de l'**assembleur AT** (la machine
virtuelle CIYAM AT). **Compiler** transforme votre fichier `.smart.c` en un fichier assembleur, `.asm`, placé
à côté.

Pendant la saisie, le Studio vérifie le contrat de deux façons :

- **Erreurs du compilateur** — le code ne compile pas. Signalées par des marqueurs rouges et dans la
  barre d'outils de l'éditeur.
- **Lint** — le code compile mais présente un point faible connu, comme l'envoi de SIGNA
  sans vérifier le solde. Signalé par des avertissements, chacun avec une indication pour le corriger.

L'**analyse du gas** s'exécute quand vous cliquez sur **Compiler** ou **Vérifier le gas**, pas pendant la saisie : sur les contrats aux longues boucles, elle prend quelques secondes. Voir [Dimensionner le montant d'activation](#size-the-activation-amount).

Le rail de workflow en haut affiche le résultat sous la forme **Écrire ✓ compile** ou le nombre
d'erreurs.

Pour le langage lui-même — syntaxe, types, fonctions intégrées — consultez le
[dépôt SmartC](https://github.com/deleterium/SmartC). Dans l'éditeur, survoler
une fonction intégrée affiche sa documentation.

## Écrire {#write}

- **La complétion** suggère les mots-clés, les fonctions intégrées, vos propres fonctions et
  variables, et les champs de struct pendant la saisie.
- **Le survol** d'un nom indique ce que c'est : un mot-clé SmartC, une fonction intégrée
  (avec le `#include` dont elle a besoin, le cas échéant), ou l'endroit où votre variable ou fonction est
  déclarée.
- **Formater le document** (<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>, sur Mac
  <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd>) remet l'indentation en ordre.

Un nouveau contrat (**Ajouter un fichier → Contrat SmartC (.smart.c)**) part d'un modèle avec la
structure qu'utilisent la plupart des contrats Signum : des codes de méthode sous forme de `#define`, une boucle sur les
transactions entrantes avec `getNextTx()`, et un `switch` qui aiguille selon le premier
nombre du message.

## Compiler {#compile}

Cliquez sur **Compiler** dans la barre d'outils de l'éditeur, ou appuyez sur
<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd> (sur Mac <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>).
Le bouton est désactivé tant que le contrat comporte une erreur de compilation.

La première compilation crée le fichier `.asm`. Une compilation ultérieure l'écrase, donc le
Studio demande avant de le remplacer. Ouvrez le fichier `.asm` pour voir le contrat compilé :
ses pages de code et de données, la disposition de la mémoire, les étiquettes, le code machine et le hash du code, ainsi que
les frais minimaux et le montant d'activation.

:::note
Ne modifiez pas le fichier `.asm` à la main sans raison : les modifications manuelles sont écrasées par
la compilation suivante.
:::

## Corriger les avertissements du lint {#fix-lint-warnings}

Le linter connaît les erreurs qui coûtent de l'argent ou bloquent les contrats. Entre autres, il
signale :

- les changements d'état ou paiements sans vérifier **qui a envoyé** la transaction ;
- `sendAmount` ou `sendBalance` sans **vérification du solde** au préalable ;
- les **boucles sans borne** ;
- un `switch` sans `default:`, qui accepte silencieusement les méthodes inconnues ;
- un `#pragma version` manquant ou différent, et un
  `#pragma optimizationLevel` manquant ;
- un **handler `catch`** manquant : après une erreur fatale, le contrat resterait mort,
  avec son solde bloqué à l'intérieur ;
- les paramètres de déploiement que le code de niveau supérieur écrase avant l'exécution de `main`.

Chaque avertissement s'accompagne d'une indication, souvent avec le code exact à ajouter. Survolez le marqueur pour
la lire.

## Dimensionner le montant d'activation {#size-the-activation-amount}

Chaque transaction vers un contrat doit porter au moins son
`#program activationAmount` ; il paie l'exécution du code. Si le pire cas coûte
plus, l'exécution s'arrête à mi-chemin. L'analyse du gas calcule le chemin le plus coûteux
dans chaque handler et avertit quand le montant d'activation ne le couvre pas :

> Le pire cas coûte 0.32 SIGNA (handler `withdraw`), mais activationAmount vaut 0.25 SIGNA.

L'indication suggère une valeur (le pire cas arrondi au 0,01 SIGNA supérieur). Les boucles sont
supposées s'exécuter un nombre fixe de fois ; une boucle plus longue coûte davantage. Pour
le modèle de coût qui sous-tend cela, voir [Concepts Signum et AT](/fr/start-here/concepts/).

Cliquez sur **Vérifier le gas** dans la barre d'outils de l'éditeur, ou sur **Compiler**, pour la lancer. Le résultat s'affiche dans la barre d'outils et, si le montant est trop bas, comme avertissement sur la ligne `#program activationAmount`. Modifier le contrat l'efface ; vérifiez à nouveau une fois terminé.

## Notes en Markdown {#notes-in-markdown}

Ajoutez un fichier Markdown (**Ajouter un fichier → Markdown (.md)**) pour des notes, un README ou
des instructions pour d'autres. L'éditeur Markdown colore la syntaxe ; il n'y a pas
d'aperçu.
