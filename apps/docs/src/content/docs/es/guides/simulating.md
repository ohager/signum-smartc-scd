---
title: Simulación y depuración
description: Recorre tu contrato paso a paso en una cadena simulada con escenarios y puntos de interrupción, e inspecciona contratos que ya están desplegados.
---

## Para qué sirve {#what-this-is-for}

Ver cómo funciona tu contrato: ejecutarlo bloque a bloque en una blockchain de mentira,
detenerte en cualquier línea, mirar cada variable y ver qué envía. Y, una vez
desplegado, observar el contrato real en la cadena.

## Cómo funciona {#how-it-works}

- Tu contrato se ejecuta en una **cadena Signum inventada** dentro del navegador. No
  ocurre nada en la red real.
- Un **escenario** aporta las transacciones que lo activan: quién envía qué, en qué
  bloque.
- **Los bloques solo existen cuando los forjas**; eso es lo que hace **⛏ Siguiente
  bloque**. Cada bloque entrega las transacciones programadas para él y el contrato se
  ejecuta.
- Los **puntos de interrupción** detienen el contrato en una línea; **Paso** avanza una
  línea de código fuente.

## Abrir el simulador {#open-the-simulator}

Haz clic en **Simular** en el carril del flujo de trabajo. Elige un escenario en la
lista **Escenario**, arriba. Un proyecto sin escenario ofrece dos maneras de empezar:
**Crear el primer escenario** o **Recorrer paso a paso el predeterminado integrado**,
una única transacción de activación, suficiente para ver arrancar el contrato.

**+ Nuevo** crea otro escenario para este contrato.

## Escribir un escenario {#write-a-scenario}

Un escenario es un archivo `.scenario.json`. Sus transacciones usan el formato propio del simulador, así que el mismo archivo también se ejecuta en una prueba (ver abajo).

```json
{
  "version": 3,
  "accounts": [
    { "id": "1001", "balance": "100_0000_0000", "label": "alice" },
    { "id": "555", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "blockheight": 0, "sender": "1001", "recipient": "1", "amount": "2_2500_0000" },
    { "blockheight": 1, "sender": "555", "recipient": "1", "amount": "2500_0000", "messageArr": ["1"] }
  ]
}
```

| Campo          | Significado                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `transactions` | Lo que ocurre: `blockheight` (desde 0), `sender`, `recipient`, `amount`                            |
| `messageArr`   | Opcional: el mensaje como números, p. ej. `["2", "100"]` para el método 2 con el argumento 100     |
| `messageText`  | Opcional: un mensaje de texto                                                                      |
| `messageHex`   | Opcional: el mensaje en hex, 8 bytes por número, byte menos significativo primero                  |
| `txid`         | Opcional: un id de transacción fijo; aleatorio si se omite                                         |
| `accounts`     | Opcional: saldos iniciales en planck (1 SIGNA = `1_0000_0000`), para que ningún saldo sea negativo. Un `label` nombra la cuenta en la tabla; sin `balance` solo la nombra |
| `creator`      | Opcional: la cuenta que despliega el contrato; `555` si se omite                                   |
| `contractId`   | Opcional: el id del contrato (ver abajo)                                                           |
| `initializers` | Opcional: valores para los defines `TESTBED_` del contrato, como en las pruebas                    |

Los números se escriben como cadenas y se permiten separadores `_`. El editor revisa el archivo mientras escribes y no simula un escenario que no puede leer; **Simular** en la barra de herramientas del editor de escenarios lo ejecuta.

El contrato recibe el id de `contractId`; si no, el `recipient` que comparten todas las transacciones; si no, `999`. Si las transacciones van a destinatarios distintos, como un pago a otra cuenta, define `contractId`. Los archivos en el formato anterior (`"version": 2`, con `block` desde 1) se siguen cargando.

`initializers` siguen las reglas del testbed: un número JSON es un número y una cadena es texto de como máximo 8 caracteres. Los ids de cuenta suelen ser demasiado grandes para un número JSON; escríbelos como cadena terminada en `n`, por ejemplo `"12345678901234567890n"`.

### Editarlo como tabla {#edit-it-as-a-table}

El editor de escenarios abre un escenario como tabla; **JSON** en su barra de herramientas muestra el archivo en sí, **Tabla** vuelve atrás.

- Una fila por transacción: bloque (contado desde 1, como en el simulador), remitente, destinatario, importe en SIGNA, mensaje y un **?** para la descripción: pasa el cursor por encima para leer el texto completo y haz clic para editarlo.
- El mensaje se muestra en páginas de cuatro números, tal como lo lee el contrato. Haz clic en `dec` sobre una celda para verla como `hex` o `text`; lo que escribas se lee en ese formato. El primer número muestra el nombre del método según los `#define` del contrato, y la flecha de al lado elige un método.
- Un `label` en `accounts` nombra una cuenta allí donde aparece su id; el creator y el contrato ya tienen nombre. Una cuenta con `label` y sin `balance` no recibe saldo inicial.
- Las líneas de comentario `//` justo encima de una transacción son su descripción; al editar la descripción se reescriben esas líneas.
- Cada cambio se guarda al instante y solo toca lo que cambiaste: los comentarios, los espacios y la forma de escribir los números se quedan como están.

La tabla lee JSON con comentarios. Un archivo con otra sintaxis JSON5, como claves sin comillas, se abre en la vista JSON. Un archivo en el formato anterior (`"version": 2`) se muestra solo para lectura; **Convertir a v3** lo reescribe en el formato actual y conserva sus comentarios.

### Usar el mismo archivo en una prueba {#use-the-same-file-in-a-test}

Importa el escenario en una prueba y pasa sus transacciones al testbed:

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

El testbed numera los contratos desde `1`, así que un escenario para una prueba como esta envía a `"recipient": "1"`. Con `loadContract(code, { contractId: 999n })`, usa `"999"`.

## Ejecutar y avanzar paso a paso {#run-and-step}

| Control                 | Qué hace                                                             |
| ----------------------- | -------------------------------------------------------------------- |
| **▶ Iniciar / Continuar** | Ejecuta hasta un punto de interrupción o hasta que termina la ronda |
| **Paso**                | Avanza una línea de código fuente                                    |
| **Paso de instrucción** | Avanza una instrucción AT (en la vista `asm`)                        |
| **⛏ Siguiente bloque**  | Forja el siguiente bloque y entrega sus transacciones                |
| **⟳ Restablecer**       | Vuelve a empezar el escenario                                        |

La barra de herramientas muestra el bloque actual, el estado (**listo**, **en
ejecución**, **detenido**, **finalizado** o **error**), los pasos dados y la línea
actual. Cuando termina una ronda, forja el siguiente bloque y pulsa **▶ Iniciar** otra
vez para ejecutarlo.

Cambia entre **source** y **asm** para seguir el contrato en SmartC o en el ensamblador
AT compilado.

### Puntos de interrupción {#breakpoints}

Haz clic en el número de una línea para poner o quitar un punto de interrupción. El
panel **Puntos de interrupción** los enumera.

## Mirar por dentro {#look-inside}

**Estado del contrato**, a la derecha, tiene estas pestañas:

- **Variables**: cada variable del contrato y su valor actual. Los campos de
  estructuras aparecen como `struct_field`. **mostrar internas** añade las variables
  auxiliares del compilador.
- **Registros**: los registros AT A y B.
- **Mapas**: las entradas de mapa del contrato, agrupadas por `key1`, cada `key2` con
  su valor. Incluye lo que el bloque en ejecución ha escrito hasta ahora; un valor que
  cambia un paso parpadea.
- **Vigilar**: solo las variables que elijas.
- **Emitidas**: las transacciones que envió el contrato, con destinatario e importe.

**Estado del libro mayor** muestra la cadena simulada: cada cuenta con su saldo
(incluidos el contrato y las comisiones pagadas) y cada transacción hasta el momento.
Los pagos que envía el contrato llegan con el siguiente bloque.

El botón de ventana emergente abre un **panel de depuración en vivo** en otra pestaña,
útil en una segunda pantalla.

:::tip
Una prueba puede pasarle sus transacciones al simulador: selecciona la prueba en el
editor de pruebas y haz clic en **Simular**. Consulta
[Pruebas](/es/guides/testing/#step-through-what-a-test-did).
:::

## Inspeccionar un contrato desplegado {#inspect-a-deployed-contract}

Cuando un contrato está en la cadena, el **inspector** muestra su estado en vivo. Crea
un proyecto **Inspeccionar contrato(s) inteligente(s)** (o añade un archivo de **Lista
de seguimiento de inspección**) y haz clic en **Añadir contrato**: introduce su id y
elige la red (Mainnet, Testnet, una testnet local, el nodo que usa tu billetera o un
nodo propio).

Para cada contrato, el inspector muestra:

- **Resumen**: nombre, descripción, creador, saldo, estado (en ejecución, detenido,
  terminado, congelado o muerto), hash del código, bloque de creación y activación
  mínima;
- **Pila de datos**: la memoria en bruto, ranura por ranura, con cada interpretación de
  un valor;
- **Mapas**: las entradas de mapa del contrato, por `key1`.

Un **Label Map** (`.labels.json`) da a las ranuras en bruto los nombres y formatos de
sus variables. Tras desplegar desde Studio, **Inspeccionar** en el mensaje de éxito abre
el nuevo contrato con etiquetas generadas a partir de tu código fuente.
