---
title: Signum- & AT-Konzepte für Entwickler
description: "Das Signum-AT-Modell für Entwickler: Aktivierung, Gebühren, Nachrichten, Maps und Limits."
---

Signum Smart Contracts sind **Automated Transactions (ATs)**, Programme für die
CIYAM-AT-Virtual-Machine. Wenn du Ethereum kennst, wird dir vieles vertraut
vorkommen, und einiges funktioniert ganz anders. Diese Seite behandelt, was du
brauchst, um Contracts zu schreiben, die funktionieren und kein SIGNA verschwenden.
Zur Sprache SmartC selbst siehe das
[SmartC-Repository](https://github.com/deleterium/SmartC).

## Ein Contract ist ein Konto {#a-contract-is-an-account}

Ein deployter Contract hat eine eigene Konto-ID und ein eigenes Guthaben. Er kann
SIGNA und Token empfangen, senden und einen Zustand halten. Niemand besitzt seine
Passphrase: Nur sein Code bewegt sein Guthaben. Einmal deployt, lässt sich der Code
nicht mehr ändern. Eine neue Version heißt ein neuer Contract.

## Contracts laufen bei Transaktionen, Block für Block {#contracts-run-on-transactions-block-by-block}

Ein Contract tut von sich aus nichts. Er läuft, wenn Transaktionen für ihn
eingetroffen sind, und zwar im darauffolgenden Block (auf Signum kommt etwa alle vier
Minuten ein Block). Bis dahin können mehrere Transaktionen warten, deshalb
verarbeitet ein Contract sie in einer Schleife:

```c
while ((currentTx.txId = getNextTx()) != 0) {
    // read sender, amount and message of this transaction, then act on it
}
```

**Leere immer die ganze Warteschlange.** Eine Transaktion, die du überspringst, ist
beim nächsten Lauf noch da, oft bei geändertem Zustand.

Im Studio: Der [Simulator](/de/guides/simulating/) macht die Blöcke explizit; du
schmiedest jeden mit **⛏ Nächster Block**.

## Aktivierungsbetrag und Gebühren {#activation-amount-and-fees}

Einen Contract auszuführen kostet SIGNA, bezahlt pro **Schritt**:

- eine gewöhnliche AT-Instruktion kostet 1 Schritt, der Aufruf einer eingebauten
  API-Funktion (`getNextTx`, `getSender`, `sendAmount`, Map-Zugriff, …) kostet 10
  Schritte;
- ein Schritt kostet 0,001 SIGNA;
- ein Lauf darf höchstens 100 000 Schritte umfassen.

Wer zahlt? Jede Transaktion an den Contract muss mindestens seinen
**Aktivierungsbetrag** (`#program activationAmount`) enthalten. Der deckt den Lauf;
der Rest des Betrags ist das, was der Absender tatsächlich sendet.
`getAmount(txId)` liefert den Betrag oberhalb des Aktivierungsbetrags.

Braucht ein Lauf mehr, als der Contract bezahlen kann, stoppt er mittendrin und
macht weiter, sobald mehr SIGNA eintreffen (der Contract ist **eingefroren**).
Bemiss den Aktivierungsbetrag also nach dem **schlimmsten Fall** einer einzelnen
Transaktion. Die [Gas-Analyse](/de/guides/writing-code/#size-the-activation-amount)
des Studios nimmt dir das ab, und API-Aufrufe sind der größte Hebel, um Contracts
günstiger zu machen.

## Nachrichten und Methodencodes {#messages-and-method-codes}

Es gibt keine Funktionsaufrufe von außen. Eine Transaktion trägt eine **Nachricht**,
und der Contract entscheidet, was sie bedeutet. Eine Nachrichtenseite hat 32 Bytes
und wird als vier 64-Bit-Zahlen gelesen:

```c
readMessage(currentTx.txId, 0, currentTx.message);   // page 0 → message[0..3]
switch (currentTx.message[0]) {                       // the method code
    case METHOD_DEPOSIT:  deposit(currentTx.message[1]); break;
    case METHOD_WITHDRAW: withdraw(); break;
    default:              /* refund or ignore unknown methods */ break;
}
```

Per Konvention ist die erste Zahl der **Methodencode**, die übrigen sind Argumente.
Längere Nachrichten erstrecken sich über mehrere Seiten (`readMessage(txId, 1, buffer)`
und so weiter).

Im Studio: Tests senden Nachrichten mit `asHexMessage([method, arg])`, Szenarien mit
`messageHex`; siehe [Testen](/de/guides/testing/) und
[Simulieren](/de/guides/simulating/#write-a-scenario).

## Zustand: Variablen und Maps {#state-variables-and-maps}

Ein Contract hat zwei Arten von Zustand:

- **Variablen**: feste Speicher-Slots (der Data Stack), deklariert als `long` (64-Bit-Ganzzahl)
  oder `fixed` (64-Bit-Festkommazahl mit 8 Nachkommastellen, praktisch für SIGNA-Beträge).
- **Maps**: Key/Key/Value-Speicher. `setMapValue(key1, key2, value)` und
  `getMapValue(key1, key2)` speichern und lesen 64-Bit-Werte; jeder kann die Maps
  eines Contracts von außen lesen, andere Contracts ebenfalls. Maps eignen sich für
  Daten pro Konto wie Guthaben: `key1` benennt die Art des Eintrags, `key2` ist die
  Konto-ID.

Im Studio: Der Simulator zeigt Variablen, der Inspector zeigt Variablen und Maps
deployter Contracts.

## Wer hat es gesendet? Berechtigungen sind deine Sache {#who-sent-it-permissions-are-your-job}

Jede Transaktion verrät dir ihren Absender (`getSender`). Es gibt keine eingebaute
Zugriffskontrolle: Wenn nur der Eigentümer auszahlen darf, vergleichst du den Absender
selbst mit dem Eigentümer. Der Linter des Studios warnt vor Handlern, die den Zustand
ändern oder Geld senden, ohne den Absender zu prüfen.

## Fehler: aufzeichnen, nicht werfen {#errors-record-dont-throw}

Ein Contract kann eine Transaktion nicht zurückdrehen. Ist eine Anfrage ungültig,
ignorierst du sie, erstattest sie zurück oder hältst einen Fehlercode fest (zum
Beispiel in einer Map unter der Transaktions-ID), den der Absender lesen kann. Ein
Fehler, den der Code nicht behandelt, etwa eine Division durch null, tötet den
Contract für immer, sein Guthaben ist verloren. Stattdessen läuft eine Funktion
`void catch()` und kann den Contract sicher herunterfahren.

## Lebenszyklus {#lifecycle}

| Zustand        | Bedeutung                                                                     |
| -------------- | ----------------------------------------------------------------------------- |
| **Beendet**    | `main()` ist zurückgekehrt oder `exit` lief; die nächste Transaktion startet `main()` erneut |
| **Gestoppt**   | `sleep` oder `halt` lief; der nächste Lauf macht danach weiter (`sleep N` wartet N Blöcke) |
| **Eingefroren** | Nicht genug Guthaben zum Weitermachen; geht weiter, sobald es aufgefüllt ist |
| **Tot**        | Ein unbehandelter Fehler; der Contract läuft nie wieder                       |

## Limits {#limits}

- **Größe:** höchstens 10240 Bytes (10 KiB) kompilierter Code. Oberhalb von 8 KiB kann
  XT Wallet das Deployment nicht signieren; siehe
  [Große Contracts](/de/guides/deploying/#large-contracts).
- **Typen:** nur `long` und `fixed`. Keine Gleitkommazahlen, kein Heap, keine Strings
  außer dem Packen von bis zu 8 Zeichen in eine Zahl.
- **Keine Außenwelt:** Ein Contract sieht nur die Blockchain: Transaktionen, Blöcke,
  Konten und andere Contracts. Daten von anderswo müssen per Transaktion hereinkommen.
- **Kein echter Zufall:** Die Zufallsfunktion ist für einen entschlossenen Angreifer
  vorhersagbar; mach wertvolle Ergebnisse nicht davon abhängig.
- **Ein Lauf ist begrenzt** durch sein Guthaben und die Schrittgrenze, vermeide also
  Schleifen, die mit der Zahl der Nutzer wachsen.

## Wenn du von Solidity kommst {#coming-from-solidity}

| Ethereum / Solidity                | Signum / SmartC                                                    |
| ---------------------------------- | ------------------------------------------------------------------ |
| Eine Funktion mit Argumenten aufrufen | Eine Transaktion mit Nachricht senden: Methodencode + bis zu 3 Zahlen pro Seite |
| Gas zahlt der Aufrufer, pro Aufruf | Aktivierungsbetrag, den jede Transaktion mitbringt                 |
| Läuft im selben Block              | Läuft im nächsten Block, für alle wartenden Transaktionen          |
| `require` / `revert`               | Kein Revert: ignorieren, erstatten oder einen Fehler aufzeichnen   |
| `mapping(address => uint)`         | `setMapValue(KEY, sender, value)`                                  |
| `msg.sender`, `msg.value`          | `getSender(txId)`, `getAmount(txId)`                               |
| Upgradefähige Proxys               | Keine Upgrades: einen neuen Contract deployen                      |

## Weiter {#next}

- [Dein erster Contract in 15 Minuten](/de/quick-start/)
- [Code schreiben](/de/guides/writing-code/) und [Testen](/de/guides/testing/)
- [Signum-Dokumentation](https://docs.signum.network/signum) zum Netzwerk selbst
