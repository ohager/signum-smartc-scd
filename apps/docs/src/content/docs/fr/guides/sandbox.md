---
title: Signum Sandbox
description: "Faites tourner une vraie blockchain Signum sur votre ordinateur : déployez et appelez des contrats gratuitement, avec des blocs à la demande."
---

## À quoi cela sert {#what-this-is-for}

La [Signum Sandbox](https://github.com/signum-network/signum-sandbox) est un nœud
Signum complet qui s'exécute sur votre ordinateur, sur une blockchain privée qui lui est propre. Rien de ce qu'elle
contient n'a de valeur, vous pouvez donc déployer, appeler et casser des contrats autant de fois que vous
le souhaitez, et c'est vous qui décidez quand le bloc suivant est créé.

Utilisez-la entre le simulateur et le Testnet :

| | Simulateur | Sandbox | Testnet |
|---|---|---|---|
| S'exécute | dans le Studio | sur votre ordinateur | sur le réseau de test public |
| Blocs | un clic par bloc | un clic par bloc, ou automatique | environ toutes les 4 minutes |
| SIGNA | inventés dans le scénario | forgés par vous, autant qu'il vous en faut | depuis un faucet |
| Vrai nœud | non | oui : vraies transactions, vraie API | oui |

Le simulateur est l'endroit pour parcourir le code pas à pas. La Sandbox est l'endroit pour vérifier
que le contrat se comporte bien sur un vrai nœud, avec de vraies transactions, un vrai portefeuille et
le vrai flux de déploiement, sans attendre les blocs ni demander de SIGNA à un faucet.

## Comment cela fonctionne {#how-it-works}

- **Un réseau factice.** Le nœud de la Sandbox appelle son réseau `Signum-LOCAL-MOCK` et
  ne dialogue avec aucun autre nœud. Sa blockchain n'existe que sur votre ordinateur.
- **Vous forgez les blocs.** La console de la Sandbox a un bouton **Forge** qui crée
  immédiatement le bloc suivant, et un interrupteur **auto** qui continue de forger à intervalle régulier.
  Chaque bloc verse 10 000 SIGNA à son forgeron, et c'est ainsi que vos comptes obtiennent des fonds.
- **Le Studio la voit comme un nœud de testnet.** Elle répond sur `http://localhost:6876`,
  l'adresse que l'inspecteur du Studio appelle **Testnet local**. Votre portefeuille s'y connecte
  comme à n'importe quel autre nœud.

## L'installer et la démarrer {#install-and-start-it}

Sous macOS et Linux :

```bash
curl -fsSL https://github.com/signum-network/signum-sandbox/releases/latest/download/install.sh | sh
```

Sous Windows, dans PowerShell :

```powershell
irm https://github.com/signum-network/signum-sandbox/releases/latest/download/install.ps1 | iex
```

Puis démarrez-la :

```bash
signum-sandbox
```

Elle répond `Sandbox started successfully — open http://localhost:6876/`. Ouvrez
cette adresse pour accéder à l'interface et à la console de la Sandbox. Elle apporte son propre Java et
ne nécessite aucun droit d'administrateur.

| Commande | Effet |
|---|---|
| `signum-sandbox` | démarre la blockchain en arrière-plan |
| `signum-sandbox stop` | l'arrête |
| `signum-sandbox status` | affiche la version et ce que dit le nœud |
| `signum-sandbox reset` | supprime la blockchain et repart de zéro |
| `signum-sandbox update` | passe à la dernière version |

Le nœud continue de tourner quand vous fermez le terminal, mais pas après une déconnexion de session ni un
redémarrage ; relancez `signum-sandbox` après l'un d'eux. Le
[README de la Sandbox](https://github.com/signum-network/signum-sandbox#readme) donne
les détails.

## Créer un compte approvisionné {#make-an-account-with-funds}

1. Dans la console de la Sandbox, ouvrez **Accounts** et cliquez sur **Create account**. La
   Sandbox affiche la phrase secrète du nouveau compte.
2. Choisissez le compte comme forgeron et cliquez sur **Forge**. La récompense du bloc
   l'enrichit.

:::caution
Les phrases secrètes de la Sandbox sont conservées en clair dans votre navigateur, volontairement : elles ne protègent
rien. N'utilisez jamais un compte de la Sandbox, ni sa phrase secrète, ailleurs, et n'apportez jamais
une vraie phrase secrète dans la Sandbox.
:::

## Connecter XT Wallet à la Sandbox {#connect-xt-wallet-to-the-sandbox}

Le Studio déploie via [XT Wallet](/fr/guides/deploying/#connect-a-wallet), donc XT
doit connaître le nœud de la Sandbox :

1. Dans XT Wallet, ouvrez **Settings** → **Networks**.
2. Sous **Add Network Node**, saisissez un **Name** (par exemple `Sandbox`), l'**Network Node URL**
   `http://localhost:6876`, et cochez **It's a test network**.
3. Sélectionnez le nouveau nœud comme réseau de XT.
4. Importez le compte de la Sandbox dans XT avec **Import Account** et sa phrase secrète.

Comme le nœud est marqué comme réseau de test, le Studio le traite comme le Testnet : cliquez sur
**Connecter le portefeuille** → **Se connecter au Testnet** dans le Studio, et la barre latérale affiche le
compte de la Sandbox et son solde.

:::tip
Votre navigateur peut vous demander si le Studio peut accéder aux appareils de votre réseau local la
première fois qu'il dialogue avec `localhost`. Autorisez-le, sinon le Studio ne peut pas voir la Sandbox.
:::

## Déployer sur la Sandbox {#deploy-to-the-sandbox}

Déployez exactement comme décrit dans [Déployer](/fr/guides/deploying/#deploy) : la page de déploiement
utilise le nœud auquel votre portefeuille est connecté, qui est désormais la Sandbox.

Après **Diffusion**, la transaction de déploiement attend un bloc. Sur la Sandbox,
ce bloc arrive quand vous le créez : cliquez sur **Forge** dans la console de la Sandbox (ou activez
**auto**). Le contrat apparaît alors dans l'onglet **Contracts** de la console, et l'étape
**Déployer** du rail de workflow compte le déploiement.

## Observer le contrat {#watch-the-contract}

Deux endroits affichent un contrat sur la Sandbox :

- **L'inspecteur du Studio.** Cliquez sur **Inspecter** dans le message de réussite du déploiement, ou ajoutez
  le contrat à une liste de suivi avec le réseau **Testnet local**. Vous obtenez la Label
  Map, donc la pile de données affiche les noms de vos variables. Voir
  [Inspecter un contrat déployé](/fr/guides/simulating/#inspect-a-deployed-contract).
- **L'onglet Contracts de la Sandbox.** Ouvrez-y un contrat pour voir sa mémoire, ses maps et
  son activité, actualisées à chaque bloc.

Un contrat ne s'exécute que lorsqu'une transaction portant au moins son montant d'activation l'atteint,
et uniquement quand un bloc est forgé. Donc, après lui avoir envoyé quelque chose, forgez un
bloc, puis un autre, et regardez de nouveau.

## Appeler le contrat {#call-the-contract}

Le tiroir **Send** de la Sandbox peut envoyer à un contrat son montant d'activation plus
des arguments, sans écrire de code. Voir
[Appeler des contrats](/fr/guides/calling-contracts/#from-the-sandbox).

## Repartir de zéro {#start-over}

`signum-sandbox reset` supprime la blockchain : les soldes des comptes, les contrats et les
transactions disparaissent, et le démarrage suivant commence avec une blockchain vide. Les phrases secrètes des comptes
restent dans votre navigateur et dans XT, donc forgez un bloc pour les approvisionner de nouveau.
