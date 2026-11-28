---
title: ¿Qué es un contrato inteligente?
description: Cuentas, transacciones, SIGNA y contratos inteligentes, explicados desde cero.
---

Esta página explica las pocas ideas que necesitas antes de crear un contrato. No hace
falta saber programar ni conocer blockchain.

## Un registro compartido que no es de nadie {#a-shared-record-that-nobody-owns}

**Signum** es una blockchain: un registro de quién posee qué y de quién envió qué a
quién, mantenido a la vez por muchos ordenadores de todo el mundo. Ninguna empresa lo
gestiona y nadie puede cambiar a escondidas lo que se ha escrito en él.

El registro crece en **bloques**. Aproximadamente cada cuatro minutos se añade un
bloque nuevo con todo lo que ha ocurrido desde el anterior.

## Cuentas y SIGNA {#accounts-and-signa}

Para participar necesitas una **cuenta**. Una cuenta tiene un id (una dirección como
`S-…`) y un saldo en **SIGNA**, la moneda de Signum. Controlas tu cuenta con una
**frase de contraseña**, un conjunto de palabras secretas. Quien conozca la frase de
contraseña controla la cuenta, así que nunca debe introducirse en un sitio web ni en
un chat.

Una **billetera** guarda tu frase de contraseña y firma en tu nombre. SmartC Studio
funciona con **XT Wallet**, una extensión de navegador.

## Transacciones {#transactions}

Cuando envías SIGNA a alguien, creas una **transacción**: de ti a esa persona, por
este importe. Una transacción también puede llevar un **mensaje**, un breve texto o
unos datos. Cada transacción cuesta una pequeña **comisión**, que va a la red.

## Contratos inteligentes {#smart-contracts}

Un **contrato inteligente** es un programa que vive en la blockchain, en una cuenta
propia. Tiene saldo, como cualquier cuenta, pero nadie posee su frase de contraseña.
Solo su código decide lo que hace.

Un contrato se despierta cuando llega una transacción. Lee quién la envió, cuánto y
qué dice el mensaje, hace lo que dice su código (recordar algo, enviar SIGNA a algún
sitio) y vuelve a dormirse. Ejecutar el código cuesta un poco de SIGNA, que cada
transacción paga con su **importe de activación**.

Como el código está en la blockchain, cualquiera puede comprobar lo que hará un
contrato, y nadie puede cambiarlo después, ni siquiera quien lo escribió. Eso es lo
que hace confiables a los contratos, y por eso es tan importante probar antes de
publicar.

## Testnet y Mainnet {#testnet-and-mainnet}

Signum tiene dos redes:

- **Mainnet**, donde los SIGNA tienen valor real;
- **Testnet**, una copia para hacer pruebas, donde los SIGNA son gratuitos y no valen
  nada.

Crearás y probarás en Studio, desplegarás en Testnet para probar tu contrato de verdad
y solo después pasarás a Mainnet.

## Qué son SmartC y SmartC Studio {#what-smartc-and-smartc-studio-are}

Los contratos de Signum se escriben en **SmartC**, un lenguaje de programación
parecido a C. **SmartC Studio** es el lugar donde escribirlos: revisa tu código,
ejecuta pruebas, simula la blockchain para que veas funcionar tu contrato y lo publica
cuando estás listo.

## Siguientes pasos {#next}

No necesitas más teoría para empezar. Prueba la
[guía rápida](/es/quick-start/): recorre un ejemplo ya terminado. Cuando quieras saber
por qué los contratos funcionan como lo hacen, lee
[Conceptos de Signum y AT](/es/start-here/concepts/).
