---
title: Signum Sandbox
description: "Eine echte Signum-Chain auf deinem eigenen Computer betreiben: Contracts kostenlos deployen und aufrufen, mit Blöcken auf Abruf."
---

## Wofür das gut ist {#what-this-is-for}

Die [Signum Sandbox](https://github.com/signum-network/signum-sandbox) ist ein
vollständiger Signum-Node, der auf deinem eigenen Computer läuft, auf einer eigenen,
privaten Chain. Nichts darauf ist etwas wert, du kannst Contracts also so oft
deployen, aufrufen und kaputt machen, wie du willst, und du entscheidest, wann der
nächste Block entsteht.

Nutze sie zwischen Simulator und Testnet:

| | Simulator | Sandbox | Testnet |
|---|---|---|---|
| Läuft | im Studio | auf deinem Computer | im öffentlichen Testnetzwerk |
| Blöcke | ein Klick pro Block | ein Klick pro Block oder automatisch | etwa alle 4 Minuten |
| SIGNA | im Szenario erfunden | von dir geschmiedet, so viel du brauchst | von einem Faucet |
| Ist ein echter Node | nein | ja: echte Transaktionen, echte API | ja |

Der Simulator ist der Ort, um Code Schritt für Schritt durchzugehen. Die Sandbox ist
der Ort, um zu prüfen, dass sich der Contract auf einem echten Node richtig verhält,
mit echten Transaktionen, einer echten Wallet und dem echten Deploy-Ablauf, ohne auf
Blöcke zu warten oder ein Faucet um SIGNA zu bitten.

## So funktioniert's {#how-it-works}

- **Ein Mock-Netzwerk.** Der Node der Sandbox nennt sein Netzwerk `Signum-LOCAL-MOCK`
  und spricht mit keinem anderen Node. Seine Chain liegt nur auf deinem Computer.
- **Du schmiedest die Blöcke.** Die Konsole der Sandbox hat eine Schaltfläche
  **Forge**, die sofort den nächsten Block erzeugt, und einen Schalter **auto**, der
  in einem Intervall weiterschmiedet. Jeder Block zahlt seinem Forger 10.000 SIGNA,
  so kommen deine Konten zu Guthaben.
- **Das Studio sieht sie als Testnet-Node.** Sie antwortet auf `http://localhost:6876`,
  die Adresse, die der Inspector des Studios **Lokales Testnet** nennt. Deine Wallet
  verbindet sich damit wie mit jedem anderen Node.

## Installieren und starten {#install-and-start-it}

Auf macOS und Linux:

```bash
curl -fsSL https://github.com/signum-network/signum-sandbox/releases/latest/download/install.sh | sh
```

Unter Windows, in PowerShell:

```powershell
irm https://github.com/signum-network/signum-sandbox/releases/latest/download/install.ps1 | iex
```

Dann starte sie:

```bash
signum-sandbox
```

Sie antwortet mit `Sandbox started successfully — open http://localhost:6876/`. Öffne
diese Adresse, um die eigene Oberfläche und Konsole der Sandbox zu erreichen. Sie
bringt ihr eigenes Java mit und braucht keine Administratorrechte.

| Befehl | Bewirkt |
|---|---|
| `signum-sandbox` | startet die Chain im Hintergrund |
| `signum-sandbox stop` | stoppt sie |
| `signum-sandbox status` | zeigt die Version und was der Node meldet |
| `signum-sandbox reset` | löscht die Chain und beginnt leer |
| `signum-sandbox update` | wechselt auf das neueste Release |

Der Node läuft weiter, wenn du das Terminal schließt, aber nicht über ein Abmelden
oder einen Neustart hinaus; führe danach `signum-sandbox` erneut aus. Das
[Sandbox-README](https://github.com/signum-network/signum-sandbox#readme) hat die
Details.

## Ein Konto mit Guthaben anlegen {#make-an-account-with-funds}

1. Öffne in der Sandbox-Konsole **Accounts** und klicke auf **Create account**. Die
   Sandbox zeigt die Passphrase des neuen Kontos.
2. Wähle das Konto als Forger und klicke auf **Forge**. Die Belohnung des Blocks macht
   es reich.

:::caution
Sandbox-Passphrasen werden absichtlich im Klartext in deinem Browser gespeichert: Sie
schützen nichts. Verwende ein Sandbox-Konto oder seine Passphrase niemals anderswo
und bring nie eine echte Passphrase in die Sandbox.
:::

## XT Wallet mit der Sandbox verbinden {#connect-xt-wallet-to-the-sandbox}

Das Studio deployt über [XT Wallet](/de/guides/deploying/#connect-a-wallet), XT muss
also den Node der Sandbox kennen:

1. Öffne in XT Wallet **Settings** → **Networks**.
2. Gib unter **Add Network Node** einen **Name** ein (zum Beispiel `Sandbox`), als
   **Network Node URL** `http://localhost:6876` und hake **It's a test network** an.
3. Wähle den neuen Node als Netzwerk von XT aus.
4. Importiere das Sandbox-Konto mit **Import Account** und seiner Passphrase in XT.

Weil der Node als Testnetzwerk markiert ist, behandelt das Studio ihn wie Testnet:
Klicke im Studio auf **Wallet verbinden** → **Mit Testnet verbinden**, und die
Seitenleiste zeigt das Sandbox-Konto und sein Guthaben.

:::tip
Dein Browser fragt beim ersten Zugriff auf `localhost` möglicherweise, ob das Studio
auf Geräte in deinem lokalen Netzwerk zugreifen darf. Erlaube es, sonst kann das
Studio die Sandbox nicht sehen.
:::

## Auf die Sandbox deployen {#deploy-to-the-sandbox}

Deploye genau wie unter [Deployen](/de/guides/deploying/#deploy) beschrieben: Die
Deploy-Seite nutzt den Node, mit dem deine Wallet verbunden ist, und das ist jetzt
die Sandbox.

Nach **Senden** wartet die Deploy-Transaktion auf einen Block. Auf der Sandbox kommt
dieser Block, wenn du ihn erzeugst: Klicke in der Sandbox-Konsole auf **Forge** (oder
schalte **auto** ein). Der Contract erscheint dann im Tab **Contracts** der Konsole,
und der Schritt **Deployen** der Workflow-Leiste zählt das Deployment.

## Den Contract beobachten {#watch-the-contract}

Zwei Orte zeigen einen Contract auf der Sandbox:

- **Der Inspector des Studios.** Klicke in der Erfolgsmeldung des Deployments auf
  **Inspizieren** oder füge den Contract mit dem Netzwerk **Lokales Testnet** einer
  Watchlist hinzu. Du bekommst die Label Map, sodass der Data Stack deine
  Variablennamen zeigt. Siehe
  [Einen deployten Contract inspizieren](/de/guides/simulating/#inspect-a-deployed-contract).
- **Der Tab Contracts der Sandbox.** Öffne dort einen Contract für seinen Speicher,
  seine Maps und seine Aktivität, bei jedem Block aktualisiert.

Ein Contract läuft nur, wenn eine Transaktion mit mindestens seinem Aktivierungsbetrag
ihn erreicht, und nur, wenn ein Block geschmiedet wird. Schmiede also nach dem Senden
etwas an ihn einen Block, dann noch einen, und sieh erneut nach.

## Den Contract aufrufen {#call-the-contract}

Die Schublade **Send** der Sandbox kann einem Contract seinen Aktivierungsbetrag plus
Argumente senden, ganz ohne Code. Siehe
[Contracts aufrufen](/de/guides/calling-contracts/#from-the-sandbox).

## Von vorn beginnen {#start-over}

`signum-sandbox reset` löscht die Chain: Guthaben der Konten, Contracts und
Transaktionen sind weg, und der nächste Start beginnt mit einer leeren Chain. Die
Passphrasen der Konten bleiben in deinem Browser und in XT, schmiede also einen Block,
um sie wieder mit Guthaben zu versorgen.
