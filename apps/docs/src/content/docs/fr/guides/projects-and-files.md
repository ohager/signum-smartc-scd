---
title: Projets et fichiers
description: Créez, organisez, sauvegardez et importez des projets et leurs fichiers.
---

## À quoi cela sert {#what-this-is-for}

Tout ce que vous construisez dans SmartC Studio vit dans un **projet** : le contrat, ses
tests, ses scénarios, ses notes et l'assembleur compilé. Ce guide montre comment créer des
projets, travailler avec leurs fichiers et en garder une sauvegarde.

## Comment cela fonctionne {#how-it-works}

- **Un projet, un contrat.** Un projet contient exactement un contrat `.smart.c`,
  plus les fichiers qui s'y rattachent. Si un projet contient un jour un second contrat, le
  rail de workflow indique qu'il est ignoré.
- **Tout reste dans votre navigateur.** Les projets sont stockés dans le stockage de ce
  navigateur, pas sur un serveur. Rien n'est téléversé tant que vous ne liez pas le projet à
  GitHub ou ne déployez pas le contrat.
- **Votre navigateur n'est pas une sauvegarde.** Effacer les données de site, changer de navigateur ou utiliser une
  fenêtre privée fait que vos projets n'y sont plus. Téléchargez un ZIP de tout ce qui
  compte pour vous, ou gardez-le synchronisé avec GitHub.

:::caution
SmartC Studio est en bêta. La façon dont les projets sont stockés peut encore changer.
Exportez régulièrement vos projets.
:::

## Créer un projet {#create-a-project}

Cliquez sur **Nouveau projet** sur la page d'accueil (ou sur **+** à côté de **Projets** dans la
barre latérale) et choisissez un **Type de projet** :

| Type de projet                            | Ce que vous obtenez                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Commencer avec un exemple (Tip Jar)**   | Un petit contrat commenté avec des tests et un scénario — celui qu'utilise le [démarrage rapide](/fr/quick-start/) |
| **Créer un contrat intelligent**          | Un contrat de départ avec la structure habituelle : une boucle sur les transactions et un `switch` sur le code de méthode |
| **Inspecter des contrats intelligents**   | Une liste de suivi pour observer des contrats déjà présents sur la blockchain, sans aucun code   |
| **Importer depuis GitHub** | Un projet issu d'un dossier d'un dépôt GitHub, lié pour le pull et le push — voir [Synchronisation GitHub](/fr/guides/github-sync/) |

Le nom que vous saisissez devient le nom du projet. Les noms de projet sont uniques ; si le nom
est déjà pris, le Studio ajoute un numéro.

## Travailler avec les fichiers {#work-with-files}

Ouvrez un projet dans la barre latérale pour voir ses fichiers. Le menu d'un dossier propose :

- **Ajouter un fichier** : un nouveau contrat (`.smart.c`), scénario (`.scenario.json`), test
  (`.test.ts`), liste de suivi d'inspection, Label Map ou note Markdown (`.md`).
- **Nouveau dossier**, pour regrouper des fichiers, par exemple les tests dans `tests/`.
- **Téléverser des fichiers…**, **Importer un ZIP…** et **Importer un dossier…** pour amener des fichiers
  depuis votre ordinateur.
- **Télécharger (zip)**, pour enregistrer le dossier avec tous ses fichiers.

Les fichiers peuvent être renommés et supprimés depuis leur propre menu. Une suppression est irréversible.

Chaque éditeur propose les mêmes actions sur les fichiers dans sa barre d'outils :

| Action                | Raccourci (Windows/Linux)                 | Raccourci (Mac)                    |
| --------------------- | ----------------------------------------- | ---------------------------------- |
| Enregistrer           | <kbd>Ctrl</kbd>+<kbd>S</kbd>              | <kbd>⌘</kbd><kbd>S</kbd>           |
| Télécharger le fichier | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> | <kbd>⇧</kbd><kbd>⌘</kbd><kbd>S</kbd> |
| Formater le document  | <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>  | <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd> |

La barre d'outils affiche **Tout est enregistré** lorsqu'il n'y a plus de modifications non enregistrées.

Voir [Types de fichiers](/fr/reference/file-types/) pour savoir à quoi sert chaque fichier.

## Sauvegarder et déplacer des projets {#back-up-and-move-projects}

- **Sauvegarder :** utilisez **Télécharger (zip)** sur le dossier du projet. Conservez le ZIP
  en lieu sûr.
- **Restaurer ou déplacer vers un autre navigateur :** cliquez sur **Importer** sur la page d'accueil (ou sur l'icône
  de téléversement à côté de **Projets**) et choisissez le ZIP.
- **Le garder sur GitHub :** liez le projet à un dossier d'un dépôt GitHub et poussez
  vos modifications. Voir [Synchronisation GitHub](/fr/guides/github-sync/).

## La page d'accueil {#the-home-page}

La page d'accueil affiche **Reprendre là où vous en étiez** (les fichiers que vous avez ouverts en dernier), vos
**Projets**, **Comment ça marche** (chaque étape ouvre sa partie du démarrage rapide) et les
liens **Apprendre**, dont cette documentation.
