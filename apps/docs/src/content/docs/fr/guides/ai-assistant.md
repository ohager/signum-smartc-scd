---
title: Assistant IA
description: Laissez un agent de programmation tel que Claude Code travailler sur vos projets, tandis que vous observez et gardez le contrôle.
---

## À quoi cela sert {#what-this-is-for}

Laissez un agent de programmation tel que Claude Code ou Codex écrire, tester et corriger votre contrat
à votre place, dans SmartC Studio, tandis que vous observez chaque modification et pouvez l'arrêter ou l'annuler
à tout moment.

## Comment cela fonctionne {#how-it-works}

L'agent parle MCP à un petit relais local, `@smartc-studio/mcp`, et le relais transmet chaque appel d'outil à l'onglet du Studio que vous avez connecté. Vous observez ce qu'il fait, pouvez prendre la main à tout moment, et pouvez annuler n'importe quel tour de son travail en un clic.

Trois idées portent le reste de ce guide :

- **Les tours.** L'assistant travaille par tours. Pendant qu'un tour s'exécute, le projet est
  verrouillé pour vous ; quand il se termine, vous retrouvez le projet.
- **Vous gardez la main.** Vous autorisez la connexion, vous pouvez prendre la main à tout moment,
  et vous pouvez restaurer le projet dans l'état où il était avant n'importe quel tour.
- **Jamais d'argent.** L'assistant n'a aucun outil pour les portefeuilles, les phrases secrètes, les comptes ou
  le déploiement. Ceux-ci restent les vôtres.

## Ce que l'assistant peut et ne peut pas faire {#what-the-assistant-can-and-cannot-do}

L'assistant peut lire et modifier les fichiers du projet, compiler, lancer le lint, analyser le gas et exécuter des tests. Il n'écrit que dans les types de fichiers d'un projet (`.smart.c`, `.test.ts`, `.ts`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.md`) et uniquement dans votre espace de travail du Studio.

Il peut aussi :

- **Créer, supprimer, déplacer et renommer des dossiers et des fichiers** à l'intérieur d'un projet. Il ne peut ni créer, ni supprimer, ni renommer des projets entiers (il peut en créer un nouveau), et il ne peut rien déplacer d'un projet à un autre. Un projet garde un seul contrat : un renommage qui ajouterait un second `.smart.c` est refusé.
- **Écrire et exécuter des scénarios.** Les fichiers de scénario que le simulateur ne peut pas lire sont refusés quand l'assistant les écrit. `run_scenario` exécute un scénario sur le contrat du projet en arrière-plan, avec le même simulateur que le débogueur, et rapporte, bloc par bloc, l'état du contrat, le solde et les transactions émises, plus les variables finales et le registre. Il ne touche jamais à votre session de débogage.
- **Se synchroniser avec GitHub** sur les projets que vous avez liés : vérifier l'état, faire un pull et un push. Un pull n'aboutit que s'il n'y a pas de conflits ; les conflits, c'est à vous de les résoudre avec **Pull** dans le menu du projet. Chaque push ouvre une boîte de dialogue de confirmation avec les fichiers modifiés et le message de commit, que vous pouvez modifier ; **Refuser** ou la fermeture de la boîte de dialogue arrête le push. Le jeton GitHub reste dans votre navigateur, et l'assistant ne le voit jamais. Voir [Synchronisation GitHub](/fr/guides/github-sync/).

Tout cela fait partie du tour de l'assistant : Restaurer annule aussi les changements de dossiers et un pull, y compris la liaison GitHub, de sorte que le push suivant n'annule pas ce qui est sur GitHub. Un push ne peut pas être annulé par Restaurer ; il est déjà sur GitHub.

Il ne peut jamais toucher aux portefeuilles, aux phrases secrètes, aux comptes ni aux réseaux, et il ne peut pas déployer. Ces outils n'existent pas, ils ne peuvent donc pas être appelés, quelle que soit la façon dont un agent est sollicité. Restaurer un tour est votre affaire, pas celle de l'agent.

Le relais n'écoute que sur `127.0.0.1`. Seules les origines propres au Studio peuvent s'y connecter ; les origines localhost uniquement quand le relais s'exécute avec `--dev`.

## Configuration {#setup}

Le plus rapide : ouvrez la boîte de dialogue de connexion dans le Studio (icône de l'assistant, en haut à droite). Elle présente ces étapes pour Claude Code, Codex et d'autres agents, avec les commandes déjà renseignées pour votre port, prêtes à copier.

**Claude Code :** une seule commande installe la [skill signum-smartc](https://github.com/ohager/signum-smartc-skill) avec le relais, sous forme de plugin :

```sh
claude plugin install signum-smartc --marketplace ohager/signum-smartc-skill
```

Redémarrez Claude Code. `/plugin` maintient la skill et le relais à jour. Sur une version de Claude Code antérieure à 2.1.275, exécutez d'abord `claude plugin marketplace add ohager/signum-smartc-skill`, puis `claude plugin install signum-smartc@signum`. Un relais que vous avez enregistré à la main avec la commande par défaut (`claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp`) continue de fonctionner ; Claude Code ignore la copie identique du plugin. Un relais enregistré à la main avec d'autres arguments n'est pas identique : supprimez-le d'abord avec `claude mcp remove smartc-studio --scope user`, sinon l'agent voit deux relais. Le relais du plugin utilise le port par défaut et le Studio hébergé ; pour tout autre cas, utilisez les étapes manuelles ci-dessous (la boîte de dialogue de connexion bascule d'elle-même vers celles-ci).

**Codex, d'autres agents, ou un port ou une origine personnalisés :**

1. Enregistrez le relais auprès de votre agent.

   Claude Code :

   ```sh
   claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Codex :

   ```sh
   codex mcp add smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Autres clients MCP :

   ```json
   { "mcpServers": { "smartc-studio": { "command": "npx", "args": ["-y", "@smartc-studio/mcp"] } } }
   ```

2. Installez la skill signum-smartc. Elle enseigne à l'agent le langage SmartC et le flux de test, ce qui améliore nettement les résultats. Une seule commande l'installe dans Claude Code, Codex et les autres agents qu'elle trouve :

   ```sh
   npx skills add ohager/signum-smartc-skill -g
   ```

3. Redémarrez votre agent pour qu'il charge les deux.

**Windows :** sous Windows natif (pas WSL), les agents ne peuvent pas lancer `npx` directement comme serveur MCP. Encapsulez-le dans `cmd /c`, par exemple `claude mcp add --scope user smartc-studio -- cmd /c npx -y @smartc-studio/mcp` ou `codex mcp add smartc-studio -- cmd /c npx -y @smartc-studio/mcp`, et `"command": "cmd", "args": ["/c", "npx", "-y", "@smartc-studio/mcp"]` dans les configurations JSON. Si le relais du plugin ne démarre pas sous Windows, désactivez-le dans `/mcp` et enregistrez le relais de cette façon.

Nécessite Node 20 ou plus récent. Mettez à jour le relais avec `npx @smartc-studio/mcp@latest`.

## Connecter et autoriser {#connect-and-allow}

1. Démarrez votre agent. Il démarre le relais de lui-même.
2. Dans le Studio, cliquez sur l'icône de l'assistant en haut à droite et choisissez **Connecter l'assistant**. Le port par défaut est `6890`. Un point sur l'icône indique l'état de la connexion : vert quand elle est établie, clignotant pendant la connexion, rouge quand quelque chose demande votre attention.
3. Le Studio affiche le nom de l'agent qui veut accéder au projet. Cliquez sur **Autoriser**.

Le Studio et le relais restent maintenant connectés jusqu'à ce que vous cliquiez sur **Déconnecter** ou fermiez l'onglet.

### Port et origines {#port-and-origins}

Utilisez un autre port avec `--port <n>` ou `SMARTC_STUDIO_PORT`, et saisissez le même port dans la boîte de dialogue de connexion. Les ports 6876 et 6877 sont réservés. Si vous hébergez vous-même le Studio, autorisez son origine avec `--allow-origin <origin>` (répétable) :

```toml
[mcp_servers.smartc-studio]
command = "npx"
args = ["-y", "@smartc-studio/mcp", "--allow-origin", "https://studio.example.com"]
```

## Travailler avec l'assistant {#working-with-the-assistant}

### Les tours et le verrou {#rounds-and-the-lock}

Un **tour** commence avec le premier appel d'écriture de l'assistant dans un projet et se termine après 60 secondes sans aucun appel visant ce projet. Le Studio enregistre vos fichiers ouverts et crée un point de contrôle au début d'un tour.

Pendant qu'un tour s'exécute, le projet est verrouillé : un bandeau indique « L'assistant IA travaille sur ce projet » et les éditeurs sont en lecture seule. Deux projets exécutent deux tours indépendants, et tous les autres projets restent librement modifiables.

### Prendre la main {#take-over}

**Prendre la main** dans le bandeau met fin au tour immédiatement et libère les éditeurs. La prochaine écriture de l'assistant est refusée, avec une indication de relire les fichiers avant d'écrire de nouveau.

### Mode suivi {#follow-mode}

Le commutateur **Suivre** dans le bandeau (activé par défaut) ouvre les fichiers que l'assistant modifie dans le projet que vous regardez, défile jusqu'à la première modification et la met en évidence. Si vous êtes dans un autre projet, le Studio ne vous en éloigne pas ; un point dans la barre latérale signale à la place le fichier modifié.

### Marqueurs de gouttière {#gutter-markers}

Après un tour, l'éditeur marque les lignes par rapport au point de contrôle créé au début du tour : lignes nouvelles en vert, lignes modifiées en bleu, lignes supprimées en rouge. Cliquez sur un marqueur pour voir le texte précédent. Les marqueurs restent jusqu'à la fin du prochain tour de ce projet.

### Activité, Restaurer et Annuler la restauration {#activity-restore-and-undo-restore}

Ouvrez **Activité** dans l'état de la connexion pour voir ce que l'assistant a fait, regroupé par tour, avec le résultat de chaque appel (compilation, tests, lint, gas). **Voir les modifications** affiche un diff pour un fichier écrit.

**Restaurer l'état précédant ce tour** remet le projet dans son état au début de ce tour. Les fichiers créés ensuite sont supprimés et les fichiers supprimés reviennent. Restaurer un tour plus ancien annule aussi les tours ultérieurs de l'assistant dans ce projet, et le Studio le signale ; les fichiers modifiés depuis ce tour sont listés avant que vous confirmiez. Restaurer crée d'abord un point de contrôle, donc la notification propose **Annuler la restauration**, et le tour conserve un bouton **Annuler la restauration** jusqu'à ce que vous restauriez de nouveau ce projet. Une annulation crée son propre point de contrôle, elle peut donc être rétablie. Après une restauration ou une annulation, la prochaine écriture de l'assistant échoue avec `user_took_over`, ce qui l'oblige à relire d'abord les fichiers.

Le fil d'activité vit en mémoire pour la durée de la session ; seuls les points de contrôle persistent.

## Diagnostics de l'éditeur sans agent {#editor-diagnostics-without-an-agent}

Le Studio vérifie vos fichiers `.smart.c` dans l'éditeur même quand aucun assistant n'est connecté :

- **Lint** signale les vérifications d'expéditeur manquantes, les envois sans vérification du solde, les boucles sans borne, un `switch` sans `default:`, un `#pragma version` manquant ou différent, un `#pragma optimizationLevel` manquant, un handler `catch` manquant, les erreurs qui se répètent à travers `catch`, et les paramètres de déploiement écrasés avant `main`.
- L'analyse du **gas** compare le coût du pire cas avec `activationAmount` et suggère une valeur qui le couvre. Elle s'exécute quand vous cliquez sur **Compiler** ou **Vérifier le gas**.

L'assistant utilise les mêmes vérifications via ses outils `lint` et `analyze_gas`.

## Dépannage {#troubleshooting}

**Port occupé / `another_session_connected`.** Un autre relais (par exemple celui d'une seconde session d'agent) occupe déjà le port, donc les appels de votre agent échouent avec `another_session_connected`. Fermez l'autre session, ou donnez à celle-ci un autre port avec `--port` et saisissez-le dans la boîte de dialogue de connexion. Un relais occupé réessaie toutes les 3 secondes et prend le port de lui-même dès que l'autre session se termine.

**Relais ou Studio obsolète / `protocol_mismatch`.** Le relais et le Studio parlent des versions de protocole différentes. Si le Studio indique que le relais est obsolète, exécutez `npx @smartc-studio/mcp@latest` et redémarrez votre agent. S'il vous demande de recharger, rechargez l'onglet du Studio.

**Demande d'autorisation du réseau local par le navigateur (à confirmer).** Une page en `https://` qui se connecte à `ws://127.0.0.1` peut amener certains navigateurs à demander l'autorisation d'accéder aux appareils de votre réseau local. Autorisez-le. Le comportement de Chrome, Firefox, Safari et Brave est encore en cours de vérification.

**Le Studio n'a pas pu joindre le relais.** Vérifiez que votre agent est lancé, que le port correspond, et que l'origine du Studio est autorisée (`--allow-origin` pour un Studio auto-hébergé).

**Un autre onglet a pris la main.** Un seul onglet du Studio est connecté à la fois. Ouvrez le menu de l'assistant (en haut à droite) dans l'onglet voulu, choisissez **Connecter l'assistant** et confirmez **Prendre la main**.
