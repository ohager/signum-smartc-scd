---
title: Deployen
description: Deploye deinen Contract auf Testnet oder Mainnet und sieh zu, wie er live geht.
---

## Wofür das gut ist {#what-this-is-for}

Deinen Contract auf der Signum-Blockchain veröffentlichen, damit echte Konten ihn
nutzen können, zuerst auf Testnet, um ihn kostenlos auszuprobieren, dann auf Mainnet.

## So funktioniert's {#how-it-works}

- **Deployen ist eine Transaktion.** Deine Wallet signiert eine Transaktion, die den
  kompilierten Contract trägt. Sobald sie in einen Block aufgenommen wurde, existiert
  der Contract auf der Chain mit einer eigenen Konto-ID.
- **Ein deployter Contract lässt sich nicht ändern oder löschen.** Um einen Fehler zu
  beheben, deployst du einen neuen Contract. Teste zuerst gründlich und probiere ihn
  immer auf Testnet aus.
- **Es kostet eine Gebühr.** Die Gebühr hängt von der Größe des Contracts ab. Die
  Deploy-Seite zeigt das Minimum.
- **Deine Wallet signiert, das Studio sieht deine Schlüssel nie.** Das Studio bereitet
  die Transaktion vor, und die Browser-Erweiterung XT Wallet bittet dich, sie zu
  bestätigen.

## Eine Wallet verbinden {#connect-a-wallet}

Klicke unten links in der Seitenleiste auf **Wallet verbinden** und wähle **Mit
Testnet verbinden** oder **Mit Mainnet verbinden**. XT Wallet muss auf einen Node
desselben Netzwerks eingestellt sein; ist es das nicht, sagt das Studio, welches
Netzwerk es erwartet hat. Sobald verbunden, zeigt die Seitenleiste dein Konto und
dein Guthaben.

## Deployen {#deploy}

Öffne die Deploy-Seite über **Deployen** in der Workflow-Leiste (oder **Deployen** im
`.asm`-Editor). Sie kompiliert den Contract und zeigt:

1. **Contract-Übersicht**: die Code-Größe und die **Mindestgebühr** fürs Deployen.
2. **Deployment per Referenz** (siehe unten): Wähle **Vollständiges Deployment** für
   einen neuen Contract.
3. **Parameter**, falls der Contract welche hat (siehe unten).
4. **Deployment-Einstellungen**:
   - **Aktivierungsbetrag (SIGNA)**: übernommen aus `#program activationAmount`.
   - **Transaktionsgebühr (SIGNA)**: mindestens das angezeigte Minimum.
   - **Frist (Minuten)**: wie lange das Netzwerk für die Aufnahme der Transaktion
     brauchen darf, höchstens 1440.

Klicke auf **Contract deployen**. Das Studio durchläuft **Transaktion vorbereiten**,
**Wallet-Bestätigung** (bestätige in XT Wallet), **Senden** und **Deployt**. Die
Erfolgsmeldung zeigt die Transaktions-ID, einen Link zum Explorer und
**Inspizieren**, das den neuen Contract im
[Inspector](/de/guides/simulating/#inspect-a-deployed-contract) öffnet.

Der Contract geht live, sobald seine Transaktion in einem Block ist, meist innerhalb
weniger Minuten. Der Schritt **Deployen** der Workflow-Leiste zeigt, wie viele
Deployments dieses Codes es im Netzwerk gibt und wie viele davon deine sind.

## Parameter {#parameters}

Manche Contracts nehmen beim Deployment Werte entgegen: einen Eigentümer, eine
Gebühr, die ID eines anderen Contracts. Sie werden beim Deployen in den Data Stack
des Contracts geschrieben, sodass derselbe Code mehrfach mit unterschiedlichen
Einstellungen deployt werden kann.

Um eine Variable zum Deploy-Parameter zu machen, markiere ihren Slot in der **Label
Map** des Contracts als Parameter (`param: true`). Die Deploy-Seite zeigt dann für
jeden ein Feld, in dem Format, das die Label Map vorgibt (eine Zahl, eine Adresse,
ein kurzer Text von bis zu 8 Bytes und so weiter), mit einer Vorschau des
resultierenden Data Stack.

:::caution
Code auf oberster Ebene eines Contracts läuft bei der ersten Aktivierung und kann
einen Parameter überschreiben. Das Studio warnt dich, wenn das passiert („Wird bei der
ersten Aktivierung von Zeile … überschrieben“), und bittet dich um Bestätigung.
:::

## Deployment per Referenz {#deploy-by-reference}

Sobald der Code eines Contracts auf der Chain liegt, lassen sich weitere Instanzen
desselben Codes **per Referenz** deployen: Es werden nur die Daten gesendet, das ist
viel günstiger. Das Studio sucht nach vorhandenen Deployments genau dieses Codes
(verbinde XT Wallet, damit es den Node fragen kann) und listet sie als Kandidaten
auf. Wähle **Per Referenz** und such das Original aus. Aktivierungsbetrag und
Speicherseiten kommen vom Original.

## Große Contracts {#large-contracts}

- Bis **8 KiB** wird ein Contract wie oben beschrieben über XT Wallet deployt.
- Zwischen **8 und 10 KiB** kann XT Wallet ihn nicht signieren. Das Studio bietet dann
  ein **Deployment eines großen Contracts** an, das stattdessen mit der Passphrase
  deines Kontos signiert.
- Oberhalb von **10 KiB** (10240 Bytes) lässt sich ein Contract gar nicht deployen.
  Mach ihn kleiner.

### Wohin deine Passphrase geht {#where-your-passphrase-goes}

Das Studio läuft komplett in deinem Browser. Bei einem großen Contract sendet es
deine Passphrase **aus deinem Browser direkt an den Signum-Node, mit dem deine Wallet
verbunden ist**, der die Transaktion signiert und sendet. Die Passphrase:

- **erreicht nie den Host des Studios.** Der Host liefert nur die Dateien des Studios
  aus; er sieht, empfängt oder protokolliert deine Passphrase oder sonst etwas, das
  du eingibst, nie;
- wird nirgends gespeichert und danach aus dem Speicher der Seite gelöscht;
- erreicht sehr wohl diesen Node, denn der Node signiert. Nutze einen Node, dem du
  vertraust.

**Am sichersten ist dein eigener Node.** Betreibe einen Signum-Node auf deinem eigenen
Computer, richte XT Wallet darauf ein (wie bei der
[Sandbox](/de/guides/sandbox/#connect-xt-wallet-to-the-sandbox) beschrieben, für
Mainnet ohne „test network“ anzuhaken) und deploye darüber: Die Passphrase verlässt
dann deinen Rechner nie.

:::danger
Eine Passphrase in eine beliebige Webseite einzugeben ist ein Risiko. Halte Contracts
besser unter 8 KiB, deploye große Contracts über deinen eigenen Node und nutze ein
eigenes Konto, das nur enthält, was das Deployment braucht.
:::

## Mainnet {#mainnet}

Mainnet verwendet echte SIGNA. Bevor du dorthin deployst:

- alle Tests bestehen und der Linter zeigt keine Warnungen;
- du hast den Contract im Simulator durch seine Szenarien laufen lassen;
- du hast ihn auf **Testnet** deployt und dort so benutzt, wie echte Nutzer es
  tun werden;
- der Aktivierungsbetrag deckt den schlimmsten Fall
  ([Code schreiben](/de/guides/writing-code/#size-the-activation-amount)).
