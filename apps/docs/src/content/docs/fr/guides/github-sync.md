---
title: Synchronisation GitHub
description: Gardez un projet synchronisé avec un dossier d'un dépôt GitHub — importer, faire un pull, résoudre les conflits, faire un commit et un push.
---

## À quoi cela sert {#what-this-is-for}

Garder un contrat dans un dépôt GitHub : le partager, le sauvegarder, travailler dessus à plusieurs,
ou le garder à côté du reste de votre code, le tout depuis le Studio.

## Comment cela fonctionne {#how-it-works}

SmartC Studio peut garder un projet synchronisé avec un dossier d'un dépôt GitHub. Vous importez un contrat depuis GitHub, récupérez les modifications des autres par un pull, résolvez les conflits, puis faites un commit et un push des vôtres, le tout depuis le menu du projet. Rien ne s'exécute en dehors de votre navigateur : le Studio dialogue directement avec `api.github.com`.

Un projet du Studio est lié à **un dossier** d'**une branche**. **Pull** récupère
ce qui a changé sur GitHub, **Commit & Push** y envoie vos modifications. Il n'y a ni
branches ni pull requests dans le Studio.

## Un projet, un contrat {#one-project-one-contract}

Un projet du Studio est un contrat. Dans un dépôt, chaque contrat vit dans son propre dossier, et ce dossier contient un petit fichier marqueur, `.smartc-studio`. Le marqueur est ce qui fait d'un dossier un projet du Studio.

```json
{ "format": 1 }
```

- `format` est la version du marqueur. Si un dépôt a un format plus récent que celui que votre Studio comprend, le Studio indique « Ce dépôt nécessite une version plus récente de Studio. » et n'y touche pas. Les clés inconnues du marqueur sont conservées quand le Studio le réécrit.
- Un dépôt peut contenir plusieurs marqueurs, donc plusieurs projets (par exemple `contracts/token` et `contracts/vault`). Lors de l'import, vous en choisissez un.
- Les marqueurs ne peuvent pas être imbriqués : un dossier marqueur sous un autre dossier marqueur est refusé.
- Si un dossier marqueur contient plus d'un `.smart.c`, seul le premier (par chemin) est importé. Les autres sont ignorés et signalés, et le pull et le push n'y touchent jamais sur GitHub.

## Ce qui est suivi {#what-is-tracked}

Sous le dossier marqueur, le Studio synchronise ces fichiers, uniquement en texte UTF-8 :

`.smart.c`, `.asm`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.ts`, `.md`

Les fichiers `.asm` générés sont suivis comme n'importe quel autre fichier. Tout le reste n'est jamais téléchargé ni modifié : un README hors du dossier, `package.json`, `.github/`, les images, les binaires, et tout fichier qui n'est pas de l'UTF-8 valide. Les dossiers vides ne sont pas poussés.

## Le jeton GitHub {#the-github-token}

Le Studio a besoin d'un jeton d'accès personnel à granularité fine :

1. Dans GitHub, créez un jeton à granularité fine et donnez-lui accès aux dépôts que vous voulez synchroniser. Pour un dépôt d'une organisation, choisissez l'organisation comme **Resource owner** ; l'organisation devra peut-être approuver le jeton.
2. Définissez la permission de dépôt **Contents: read and write**.
3. Collez-le dans le Studio quand il le demande.

Le jeton est stocké dans le `localStorage` de ce navigateur et n'est envoyé qu'à `api.github.com`. Pour le changer ou l'oublier, ouvrez « Jeton GitHub… » dans le menu du projet d'un projet lié ou dans la boîte de dialogue d'import, ou choisissez « Changer de jeton » quand une erreur indique que GitHub a rejeté le jeton ou lui a refusé l'accès. L'assistant IA ne peut pas voir le jeton.

## Importer {#import}

Dans la liste des projets, choisissez « Importer depuis GitHub », saisissez `owner/repo` (ou une URL github.com) et une branche, puis recherchez le dépôt. Le Studio liste les projets (dossiers marqueurs) qu'il trouve, avec le nombre de fichiers suivis et ignorés. Choisissez-en un et importez-le comme nouveau projet.

La même importation est aussi un type de projet dans **Nouveau projet** : choisissez-y **Importer depuis GitHub**. Le champ de nom fixe le nom du projet ; il reprend d'abord le nom du dossier (celui du dépôt pour la racine), et vous pouvez le modifier.

## Initialiser un dossier {#initialize-a-folder}

Si le dépôt n'a pas encore de marqueur, est vide, ou a un dossier existant qui peut encore recevoir un marqueur, choisissez un dossier à initialiser (la racine du dépôt convient aussi). Le Studio vous demande de confirmer, puis crée sur GitHub un commit, « Initialize SmartC Studio project », qui ne contient que le marqueur. Si le dossier contient déjà un marqueur invalide, le commit l'écrase, après votre confirmation. Un marqueur valide est laissé tel quel. Votre jeton doit pouvoir pousser vers le dépôt.

## Lier un projet existant {#link-an-existing-project}

Pour un projet que vous avez commencé dans le Studio, choisissez « Lier à GitHub… » dans le menu du projet et sélectionnez un dépôt, une branche et un dossier : un dossier de projet existant, ou un nouveau à initialiser. Lier un dossier sans marqueur l'initialise d'abord, donc votre premier push est un deuxième commit. La liaison peut aussi rapatrier des fichiers, et elle indique ce qu'elle a écrit et ignoré.

Si une boîte de dialogue de conflit au moment de la liaison est annulée, le projet reste lié mais a besoin d'un pull pour terminer.

### Un autre contrat dans le même dépôt {#another-contract-in-the-same-repo}

Pour ajouter un second contrat à un dépôt qui en contient déjà un, disons `contracts/a`, liez le nouveau projet et choisissez « Initialiser un nouveau dossier ». Vous pouvez saisir un dossier qui n'existe pas encore : le Studio suggère un voisin du premier dossier de projet, nommé d'après votre projet (le projet « B » donne `contracts/b`), et vous pouvez le modifier ou choisir à la place un dossier existant sans marqueur. Le dossier doit être un chemin relatif, ne peut se trouver ni au-dessus ni au-dessous d'un autre dossier marqueur, et ne peut ni être un fichier sur GitHub ni se trouver en dessous. Le Studio ne fait un commit que de `contracts/b/.smartc-studio` (GitHub crée le dossier avec lui), et votre premier push y ajoute les fichiers de B ; `contracts/a` n'est pas touché. L'import s'en tient aux dossiers existants et propose « Initialiser » dès qu'au moins un dossier existant peut recevoir un marqueur.

Un badge d'état indique où vous en êtes : synchronisé, modifications locales, distant en avance, ou les deux. Le Studio interroge GitHub à l'ouverture du projet et quand la fenêtre reprend le focus, au plus toutes les 30 secondes.

Pour voir où un projet est lié, survolez le badge, ouvrez le menu du projet, ou regardez sa carte sur la page d'accueil : chacun affiche `owner/repo · branch · folder` (`/` est la racine du dépôt). **Ouvrir sur GitHub** dans le menu du projet ouvre ce dossier sur github.com.

## Pull {#pull}

« Pull » récupère ce qui a changé sur GitHub.

- Un fichier modifié d'un seul côté est repris sans rien demander.
- Un fichier modifié des deux côtés est un conflit. Pour chacun, choisissez **La mienne** ou **La leur**, avec un diff des deux versions, puis appliquez.
- Juste après un pull, « Annuler le pull » restaure vos fichiers et l'état précédent de la liaison. L'action est refusée si vous avez modifié des fichiers entre-temps.

## Push {#push}

« Commit & Push… » liste vos modifications et demande un message de commit. Le commit va directement sur la branche liée ; il n'y a ni branches ni pull requests dans le Studio.

- Si la branche a avancé sur GitHub depuis votre dernier pull, le push s'arrête avec « La branche a avancé sur GitHub — faites d'abord un pull. » Faites un pull, résolvez les éventuels conflits, puis poussez de nouveau.
- Si un fichier local se trouve à un chemin où GitHub a un fichier que le Studio ignore, le push est refusé et vous demande de renommer votre fichier.

## L'assistant {#the-assistant}

L'assistant IA peut vérifier l'état de la synchronisation, faire un pull et un push, mais il ne voit jamais le jeton. Si aucun jeton n'est stocké, il vous demande d'en ajouter un ici. Si GitHub rejette le jeton ou lui refuse l'accès, par exemple parce qu'il peut lire le dépôt mais pas y écrire, le Studio affiche le même message avec « Changer de jeton », et l'assistant vous demande de changer le jeton.

- **Pull :** l'assistant ne fait un pull que s'il n'y a pas de conflits. En cas de conflits, rien ne change ; il liste les fichiers et vous demande de faire le pull et de les résoudre vous-même.
- **Push :** chaque push de l'assistant ouvre une boîte de dialogue avec la cible, les fichiers modifiés et le message de commit. Vous pouvez modifier le message ; **Refuser** ou la fermeture de la boîte de dialogue arrête le push, tout comme une boîte de dialogue laissée ouverte jusqu'à l'expiration de l'appel de l'assistant.
- **Annulation :** un pull de l'assistant fait partie de son tour, donc **Restaurer** remet les fichiers et la liaison. Un push est sur GitHub et y reste.

Tant qu'un tour de l'assistant s'exécute sur un projet, vos propres pull et push sont désactivés pour ce projet.

## Limites {#limits}

- GitHub uniquement. D'autres hébergeurs pourraient venir plus tard.
- Pas de branches ni de pull requests dans le Studio ; vous travaillez sur la branche liée.
- Les dossiers vides ne sont pas poussés.
- Les très gros dépôts dont GitHub tronque l'arborescence échouent avec un message.
- Un projet est un contrat (voir plus haut).
