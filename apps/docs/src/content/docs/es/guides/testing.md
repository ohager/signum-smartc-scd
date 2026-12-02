---
title: Pruebas
description: Escribe y ejecuta pruebas unitarias de tu contrato en Studio.
---

## Para qué sirve {#what-this-is-for}

Demostrar que tu contrato hace lo que debe, antes de que custodie los SIGNA de nadie.
Las pruebas se ejecutan en una fracción de segundo, dentro del navegador, sin
blockchain, y puedes volver a ejecutarlas después de cada cambio.

## Cómo funciona {#how-it-works}

Un archivo de pruebas (`.test.ts`) está junto al contrato. Cada prueba:

1. prepara un **escenario**: una lista de transacciones, cada una con una altura de
   bloque, un remitente y un importe (y, opcionalmente, un mensaje);
2. **carga** el contrato en una cadena simulada y **ejecuta** el escenario;
3. **comprueba** el resultado: variables del contrato, entradas de mapas, las
   transacciones que envió el contrato.

Las pruebas se escriben en TypeScript con el conocido estilo `describe` / `it` /
`expect` de [Vitest](https://vitest.dev) y usan el paquete
[`signum-smartc-testbed`](https://github.com/ohager/signum-smartc-testbed) para manejar
el contrato. Studio las ejecuta por sí mismo; no hay nada que instalar.

## Escribir una prueba {#write-a-test}

**Añadir archivo → Prueba (.test.ts)** crea un archivo inicial. Si la carpeta tiene un
contrato, el archivo inicial ya lo importa:

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { SimulatorTestbed, type TransactionObj } from "signum-smartc-testbed";
import ContractCode from "./my-contract.smart.c?raw";

// Transactions sent to the contract. Block 1 activates it.
const Scenario: TransactionObj[] = [
  { blockheight: 1, amount: 2_0000_0000n, sender: 10n, recipient: 1n },
];

describe("my-contract", () => {
  let testbed: SimulatorTestbed;

  beforeEach(() => {
    testbed = new SimulatorTestbed(Scenario).loadContract(ContractCode).runScenario();
  });

  it("activates", () => {
    expect(testbed.getTransactions().length).toBeGreaterThan(0);
  });
});
```

Cosas que conviene saber:

- **Importa el contrato como texto** con el sufijo `?raw`: `./tip-jar.smart.c?raw`.
  También puedes importar tus propios archivos auxiliares `.ts` del mismo proyecto.
- **Los importes están en planck** y se escriben como `bigint`: `1_0000_0000n` es
  1 SIGNA. Una transacción debe llevar al menos el importe de activación del contrato;
  si no, el contrato no se ejecuta.
- **Quién es quién:** el primer contrato que cargas recibe el id de cuenta `1n` y su
  creador es `555n`, salvo que pases otro:
  `loadContract(code, { creator: 777n })`.
- **Mensajes:** pasa un código de método y sus argumentos con
  `messageHex: asHexMessage([1n, 100n])` (importa `asHexMessage` desde
  `signum-smartc-testbed`), o un texto con `messageText`.

### Comprobar el resultado {#checking-the-result}

| Llamada                                      | Devuelve                                           |
| -------------------------------------------- | -------------------------------------------------- |
| `getContractMemoryValue("totalTips")`        | Una variable del contrato (los campos de estructuras como `currentTx_amount`) |
| `getContractMapValue(key1, key2)`            | Una entrada de mapa, `0n` si no está definida      |
| `getContractMapValues(key1)`                 | Todas las entradas bajo `key1`                     |
| `getTransactions()`                          | Todas las transacciones de la cadena simulada      |
| `getTransactionsSentByContract(blockheight)` | Lo que el contrato envió en un bloque              |
| `getAccount(id)`                             | Una cuenta y su saldo                              |
| `sendTransactionAndGetResponse([tx])`        | Envía más transacciones y devuelve la respuesta del contrato |

Las aserciones disponibles son `toBe`, `toEqual`, `toStrictEqual`, `toBeDefined`,
`toBeUndefined`, `toBeNull`, `toBeTruthy`, `toBeFalsy`, `toBeGreaterThan`,
`toBeLessThan`, `toContain`, `toHaveLength`, `toMatchObject` y `toThrow`, cada una con
`.not`. Además de `describe` e `it` (o `test`) hay `.skip`, `.only`, `it.todo` y los
hooks `beforeAll` / `afterAll` / `beforeEach` / `afterEach`.

### Qué probar {#what-to-test}

Para cada método de tu contrato, aspira al menos a:

1. el **camino feliz**: una entrada correcta da el estado esperado;
2. la **comprobación de permisos**: quien no puede llamarlo no cambia nada;
3. **entradas no válidas**: valores cero, negativos o fuera de rango;
4. **casos límite**: límites, errores de uno en uno, un saldo vacío.

Las pruebas del [Tip Jar](/es/quick-start/#test) son un pequeño ejemplo de los puntos 1
y 2.

### Usar un archivo de escenario {#use-a-scenario-file}

Una prueba puede ejecutar directamente un escenario del simulador: importa el archivo `.scenario.json` y pasa sus transacciones al testbed. Consulta [Usar el mismo archivo en una prueba](/es/guides/simulating/#use-the-same-file-in-a-test).

```ts
import scenario from "./tip-jar.scenario.json";

const testbed = new SimulatorTestbed()
  .loadContract(ContractCode)
  .runScenario(scenario.transactions);
```

## Ejecutar pruebas {#run-tests}

- **Ejecutar**, en la barra de herramientas, ejecuta el archivo completo.
- Los iconos de ejecución del margen ejecutan una sola prueba o todas las de un mismo
  `describe`.
- El panel **Resultados** muestra cada prueba como superada, fallida, omitida o con
  tiempo agotado. Una aserción fallida muestra lo esperado y lo recibido; haz clic en
  ella para ir a la línea.
- El carril del flujo de trabajo muestra el resultado del proyecto: **✓ 3 correctas**,
  **1 fallidas** o **sin pruebas**.

### Ejecutar todas las pruebas {#run-all-tests}

Pulsa **Probar** en el carril del flujo de trabajo para abrir la página **Pruebas** del
proyecto. Ejecuta todos los archivos de prueba del proyecto de una vez y lista cada
archivo con sus pruebas correctas y fallidas; una prueba fallida muestra su mensaje.
Pulsa una prueba fallida para abrir su archivo justo en esa prueba, con los resultados
ya en el editor. **Ejecutar todo** vuelve a ejecutar el conjunto y **Detener** termina
una ejecución antes de tiempo. Después, la celda **Probar** del carril muestra el
balance de todo el proyecto.

### Ver los valores {#see-the-values}

Tras una ejecución, Studio muestra valores al final de las líneas de la prueba: lo que
contenía una variable, lo que devolvió una llamada. Haz clic en un valor para
inspeccionarlo en el panel **Valor**. Cuando una línea se ejecutó varias veces (en un
bucle o en un auxiliar compartido), el panel muestra la última ejecución.

### Recorrer paso a paso lo que hizo una prueba {#step-through-what-a-test-did}

Selecciona una prueba y haz clic en **Simular**: el simulador reproduce las
transacciones que envió esa prueba, de modo que puedes recorrer el contrato línea a
línea. Las aserciones no se reevalúan mientras avanzas paso a paso. Consulta
[Simulación y depuración](/es/guides/simulating/).

### Depurar el propio código de la prueba {#debug-the-test-code-itself}

Para poner puntos de interrupción en el código de la **prueba** con las DevTools de tu
navegador, marca **Ejecución de depuración (DevTools)** y pulsa **Ejecutar**. Abre
primero las DevTools; no pueden engancharse a una ejecución que ya ha empezado. Tu
archivo de pruebas aparece en el panel Sources bajo la ruta de su proyecto. En este
modo las pruebas se ejecutan en la propia página, así que un contrato que entre en un
bucle infinito bloquea la pestaña.
