---
title: Conceptos de Signum y AT para desarrolladores
description: "El modelo AT de Signum para desarrolladores: activación, comisiones, mensajes, mapas y límites."
---

Los contratos inteligentes de Signum son **Automated Transactions (ATs)**, programas
para la máquina virtual CIYAM AT. Si conoces Ethereum, mucho te resultará familiar y
unas pocas cosas funcionan de forma bastante distinta. Esta página reúne lo que
necesitas para escribir contratos que funcionen y no malgasten SIGNA. Para el lenguaje
SmartC en sí, consulta el
[repositorio de SmartC](https://github.com/deleterium/SmartC).

## Un contrato es una cuenta {#a-contract-is-an-account}

Un contrato desplegado tiene su propio id de cuenta y su propio saldo. Puede recibir
SIGNA y tokens, enviarlos y guardar estado. Nadie posee su frase de contraseña: solo
su código mueve sus fondos. Una vez desplegado, el código no se puede modificar. Una
versión nueva significa un contrato nuevo.

## Los contratos se ejecutan con transacciones, bloque a bloque {#contracts-run-on-transactions-block-by-block}

Un contrato no hace nada por sí solo. Se ejecuta cuando le han llegado transacciones,
en el bloque siguiente (en Signum llega un bloque más o menos cada cuatro minutos).
Para entonces puede haber varias transacciones esperando, así que un contrato las
procesa en un bucle:

```c
while ((currentTx.txId = getNextTx()) != 0) {
    // read sender, amount and message of this transaction, then act on it
}
```

**Vacía siempre toda la cola.** Una transacción que te saltas sigue ahí en la
siguiente ejecución, a menudo con el estado ya cambiado.

En Studio: el [simulador](/es/guides/simulating/) hace explícitos los bloques; tú
forjas cada uno con **⛏ Siguiente bloque**.

## Importe de activación y comisiones {#activation-amount-and-fees}

Ejecutar un contrato cuesta SIGNA, que se pagan por **paso**:

- una instrucción AT normal cuesta 1 paso; una llamada a una función de la API
  integrada (`getNextTx`, `getSender`, `sendAmount`, acceso a mapas, …) cuesta 10
  pasos;
- un paso cuesta 0,001 SIGNA;
- una ejecución puede durar como máximo 100 000 pasos.

¿Quién paga? Cada transacción dirigida al contrato debe llevar al menos su
**importe de activación** (`#program activationAmount`). Eso cubre la ejecución; el
resto del importe es lo que el remitente realmente envía. `getAmount(txId)` devuelve
el importe que excede el importe de activación.

Si una ejecución necesita más de lo que el contrato puede pagar, se detiene a medias y
continúa cuando llega más SIGNA (el contrato queda **congelado**). Por eso conviene
dimensionar el importe de activación para el **peor caso** de una sola transacción. El
[análisis de gas](/es/guides/writing-code/#size-the-activation-amount) de Studio lo
hace por ti, y las llamadas a la API son la palanca más importante para abaratar los
contratos.

## Mensajes y códigos de método {#messages-and-method-codes}

No hay llamadas a funciones desde fuera. Una transacción lleva un **mensaje** y el
contrato decide qué significa. Una página de mensaje son 32 bytes, que se leen como
cuatro números de 64 bits:

```c
readMessage(currentTx.txId, 0, currentTx.message);   // page 0 → message[0..3]
switch (currentTx.message[0]) {                       // the method code
    case METHOD_DEPOSIT:  deposit(currentTx.message[1]); break;
    case METHOD_WITHDRAW: withdraw(); break;
    default:              /* refund or ignore unknown methods */ break;
}
```

Por convención, el primer número es el **código de método** y los demás son
argumentos. Los mensajes más largos ocupan varias páginas (`readMessage(txId, 1, buffer)`
y así sucesivamente).

En Studio: las pruebas envían mensajes con `asHexMessage([method, arg])` y los
escenarios con `messageHex`; consulta [Pruebas](/es/guides/testing/) y
[Simulación](/es/guides/simulating/#write-a-scenario).

## Estado: variables y mapas {#state-variables-and-maps}

Un contrato tiene dos clases de estado:

- **Variables**: ranuras de memoria fijas (la pila de datos), declaradas como `long`
  (entero de 64 bits) o `fixed` (punto fijo de 64 bits con 8 decimales, práctico para
  importes en SIGNA).
- **Mapas**: almacenamiento clave/clave/valor. `setMapValue(key1, key2, value)` y
  `getMapValue(key1, key2)` guardan y leen valores de 64 bits; cualquiera puede leer
  los mapas de un contrato desde fuera, y otros contratos también. Los mapas encajan
  con datos por cuenta, como los saldos: `key1` nombra el tipo de entrada y `key2` es
  el id de la cuenta.

En Studio: el simulador muestra las variables; el inspector muestra las variables y
los mapas de los contratos desplegados.

## ¿Quién lo envió? Los permisos son cosa tuya {#who-sent-it-permissions-are-your-job}

Cada transacción te dice quién es su remitente (`getSender`). No hay control de acceso
integrado: si solo el propietario puede retirar fondos, compara tú mismo el remitente
con el propietario. El linter de Studio avisa de los manejadores que cambian el estado
o envían fondos sin comprobar el remitente.

## Errores: registra, no lances {#errors-record-dont-throw}

Un contrato no puede revertir una transacción. Si una solicitud no es válida, ignórala,
reembólsala o registra un código de error (por ejemplo en un mapa, bajo el id de la
transacción) para que el remitente lo lea. Un fallo que el código no gestiona, como
una división por cero, mata el contrato para siempre y su saldo se pierde. En su lugar
se ejecuta una función `void catch()`, que puede cerrar el contrato de forma segura.

## Ciclo de vida {#lifecycle}

| Estado         | Significado                                                                    |
| -------------- | ------------------------------------------------------------------------------ |
| **Finalizado** | `main()` terminó o se ejecutó `exit`; la siguiente transacción vuelve a iniciar `main()` |
| **Detenido**   | Se ejecutó `sleep` o `halt`; la siguiente ejecución continúa a partir de ahí (`sleep N` espera N bloques) |
| **Congelado**  | No hay saldo suficiente para continuar; se reanuda cuando recibe fondos        |
| **Muerto**     | Un fallo no gestionado; el contrato no vuelve a ejecutarse nunca               |

## Límites {#limits}

- **Tamaño:** como máximo 10240 bytes (10 KiB) de código compilado. A partir de 8 KiB,
  XT Wallet no puede firmar el despliegue; consulta
  [Contratos grandes](/es/guides/deploying/#large-contracts).
- **Tipos:** solo `long` y `fixed`. Sin coma flotante, sin heap, sin cadenas más allá
  de empaquetar hasta 8 caracteres en un número.
- **Sin mundo exterior:** un contrato solo ve la blockchain: transacciones, bloques,
  cuentas y otros contratos. Los datos de cualquier otro sitio deben llegar mediante
  transacciones.
- **Sin aleatoriedad real:** la función aleatoria es predecible para un atacante
  decidido; no basees resultados valiosos en ella.
- **Cada ejecución está acotada** por sus fondos y por el tope de pasos, así que evita
  los bucles que crecen con el número de usuarios.

## Si vienes de Solidity {#coming-from-solidity}

| Ethereum / Solidity                  | Signum / SmartC                                                    |
| ------------------------------------ | ------------------------------------------------------------------ |
| Llamar a una función con argumentos  | Enviar una transacción con un mensaje: código de método + hasta 3 números por página |
| El llamador paga el gas, por llamada | Importe de activación incluido en cada transacción                 |
| Se ejecuta en el mismo bloque        | Se ejecuta en el bloque siguiente, para todas las transacciones en espera |
| `require` / `revert`                 | Sin revert: ignorar, reembolsar o registrar un error               |
| `mapping(address => uint)`           | `setMapValue(KEY, sender, value)`                                  |
| `msg.sender`, `msg.value`            | `getSender(txId)`, `getAmount(txId)`                               |
| Proxies actualizables                | Sin actualizaciones: despliega un contrato nuevo                   |

## Siguientes pasos {#next}

- [Tu primer contrato en 15 minutos](/es/quick-start/)
- [Escribir código](/es/guides/writing-code/) y [Pruebas](/es/guides/testing/)
- [Documentación de Signum](https://docs.signum.network/signum) sobre la red en sí
