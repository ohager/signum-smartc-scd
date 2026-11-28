---
title: Confidentialité
description: "SmartC Studio et cette documentation ne collectent rien sur vous : ni comptes, ni analyses, ni cookies, ni suivi."
---

**En bref : nous ne collectons rien.** SmartC Studio et cette documentation n'ont ni
comptes utilisateur, ni outil d'analyse, ni suivi, ni publicité, ni cookies. Vos projets
restent dans votre navigateur. Cette page explique en détail ce qu'il advient de vos
données, pour que vous puissiez le vérifier vous-même.

_Dernière modification : 28 novembre 2026._

## Ce qui reste dans votre navigateur {#what-stays-in-your-browser}

Le Studio s'exécute entièrement dans votre navigateur. Tout ce que vous créez ou
configurez y est conservé, dans le stockage propre au navigateur, et nulle part ailleurs :

- vos projets et vos fichiers (IndexedDB pour le contenu, localStorage pour la liste des fichiers) ;
- vos réglages : thème de couleurs, langue, disposition, réseaux de l'inspecteur (localStorage) ;
- votre jeton GitHub, si vous utilisez la [synchronisation GitHub](/fr/guides/github-sync/) (localStorage).

Rien de tout cela ne nous est envoyé, car il n'y a pas de « nous » à qui l'envoyer : le Studio
n'a pas de serveur propre. Effacer les données de site du Studio dans votre navigateur
supprime tout, alors exportez ou synchronisez les projets que vous voulez garder.

## Avec qui votre navigateur communique, et pourquoi {#what-your-browser-talks-to-and-why}

Le Studio et cette documentation sont des sites statiques. Comme tout site web, ils sont
servis par un hébergeur, et certaines fonctions communiquent avec des services que vous choisissez. Les voici tous :

| Qui | Quand | Ce qu'ils reçoivent |
|---|---|---|
| **Vercel** (héberge le Studio et la documentation) | quand vous chargez une page | votre adresse IP et les données de requête habituelles (navigateur, page), comme tout serveur web. Nous n'utilisons pas les analyses de Vercel, et nous ne consultons ni ne conservons ces journaux. |
| **Nœuds Signum** | quand vous connectez un portefeuille, déployez, inspectez un contrat ou vérifiez des déploiements | les requêtes correspondantes : votre identifiant de compte, des identifiants de contrat, des transactions. Le nœud dépend de vous : celui de votre portefeuille, un nœud public par défaut (`europe.signum.network`, `europe3.testnet.signum.network`), le vôtre, ou la [Sandbox](/fr/guides/sandbox/) sur votre ordinateur. |
| **GitHub** (`api.github.com`) | uniquement si vous utilisez la synchronisation GitHub | votre jeton et le contenu du dépôt que vous poussez ou récupérez. |
| **Le relais de l'assistant IA** | uniquement si vous connectez l'[assistant IA](/fr/guides/ai-assistant/) | il s'exécute sur votre propre ordinateur (`127.0.0.1`) ; ce qu'il transmet ensuite dépend de l'outil d'IA que vous y connectez. |

Les polices sont intégrées au Studio et à la documentation, donc aucun service de polices ne voit votre visite.
Les liens vers d'autres sites (l'explorateur de blocs, GitHub, la documentation de Signum) ne vous y
mènent que lorsque vous cliquez dessus.

## Votre portefeuille et vos phrases secrètes {#your-wallet-and-passphrases}

Votre portefeuille (XT Wallet) détient vos clés ; le Studio ne les voit jamais. Il prépare les
transactions et le portefeuille vous demande de confirmer.

La seule exception est le déploiement d'un contrat volumineux (8 à 10 Kio), que XT
Wallet ne peut pas signer. Dans ce cas, le Studio envoie la phrase secrète que vous saisissez, depuis votre navigateur
directement au nœud Signum auquel votre portefeuille est connecté, qui signe la transaction.
Elle n'atteint **jamais** l'hébergeur du Studio, n'est pas stockée et n'est pas consignée dans les journaux par le Studio.
Voir [Où va votre phrase secrète](/fr/guides/deploying/#where-your-passphrase-goes).

## Les contrats intelligents que vous déployez {#the-smart-contracts-you-deploy}

Une blockchain est publique par conception. Tout ce que vous déployez sur Signum, et chaque
transaction que vous envoyez, est visible par tous, définitivement, et ne peut pas être supprimé. C'est
la nature du réseau, pas quelque chose que le Studio peut changer.

## Questions {#questions}

Posez-les dans les [issues GitHub](https://github.com/ohager/signum-smartc-scd/issues) du projet.
Si cette politique change, la modification est visible dans l'historique public du projet, et
la date ci-dessus est mise à jour.
