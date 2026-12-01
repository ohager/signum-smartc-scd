---
title: Tu primer contrato en 15 minutos
description: Escribe, prueba, simula y despliega un contrato en Testnet con SmartC Studio.
---

En esta guía rápida llevarás un contrato pequeño y ya terminado, el **Tip Jar**
(la hucha de propinas), por los cuatro pasos que sigue todo contrato en SmartC
Studio: **escribir**, **probar**, **simular** y **desplegar**. No tienes que escribir
código tú mismo; el objetivo es ver cómo encajan las piezas.

## Qué vas a crear {#what-youll-build}

El Tip Jar es un contrato al que cualquiera puede enviar SIGNA como propina. Recuerda
cuánto ha dado cada remitente y cuánto ha entrado en total. La cuenta que lo
desplegó, el **creador**, puede retirar las propinas enviándole un mensaje.

## Qué necesitas {#what-you-need}

- Un navegador de escritorio. SmartC Studio funciona por completo en el navegador; no
  hay nada que instalar y tus proyectos se guardan en este navegador.
- **Solo para el último paso (Desplegar):** la extensión de navegador XT Wallet con
  una cuenta en **Testnet** y unos cuantos SIGNA de prueba. Los SIGNA de Testnet son
  gratuitos y no valen nada, así que ahí no puedes perder dinero real. La
  [documentación de Signum](https://docs.signum.network/signum) explica cómo crear
  una billetera y una cuenta.

Los tres primeros pasos puedes hacerlos sin ninguna billetera.

## Escribir {#write}

1. Abre [SmartC Studio](https://smartc-studio.signum-network.dev).
2. Haz clic en **Nuevo proyecto**. En **Tipo de proyecto**, elige **Empezar con un
   ejemplo (Tip Jar)**, ponle al proyecto un nombre de al menos 4 caracteres y haz
   clic en **Crear**.

   Studio crea cuatro archivos y abre el contrato, `tip-jar.smart.c`:

   | Archivo                 | Qué es                                       |
   | ----------------------- | -------------------------------------------- |
   | `tip-jar.smart.c`       | El contrato, escrito en SmartC               |
   | `tip-jar.test.ts`       | Pruebas unitarias del contrato               |
   | `tip-jar.scenario.json` | Una lista de transacciones para el simulador |
   | `README.md`             | Una breve descripción del proyecto           |

3. Lee el contrato. Los comentarios explican cada parte. Tres ideas son las más
   importantes.

   **Cada transacción ejecuta el contrato.** El contrato exige un importe de
   activación de 0,25 SIGNA. Cada transacción que se le envía tiene que llevar al
   menos esa cantidad, que paga la ejecución del código. Lo que se añada por encima es
   la propina:

   ```c
   #program activationAmount 0_2500_0000
   ```

   **El contrato procesa sus transacciones una por una.** `main()` itera hasta que no
   queda ninguna transacción. Una transacción con importe se registra como propina;
   una cuyo mensaje empieza por `1` (`WITHDRAW`) es una solicitud de pago:

   ```c
   while ((currentTx.txId = getNextTx()) != 0) {
       currentTx.sender = getSender(currentTx.txId);
       currentTx.amount = getAmount(currentTx.txId);
       readMessage(currentTx.txId, 0, currentTx.message);

       if (currentTx.amount > 0) {
           recordTip();
       }
       if (currentTx.message[0] == WITHDRAW) {
           withdraw();
       }
   }
   ```

   **Solo el creador cobra.** `withdraw()` ignora a cualquier otra persona. Un
   contrato no lanza errores; simplemente no hace nada:

   ```c
   if (currentTx.sender != creator) {
       return;
   }
   ```

4. Pasa el cursor sobre una función integrada como `getNextTx` para leer su
   documentación. Los errores y las advertencias se marcan en el editor mientras
   escribes; el Tip Jar no tiene ninguno.
5. Haz clic en **Compilar** (o pulsa <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>; en
   Mac, <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>). Studio lo confirma con "Contrato
   inteligente compilado — ¡archivo ensamblador creado!" y escribe `tip-jar.asm` junto
   al contrato. Ese es el código que se ejecutará en la blockchain.

Arriba a la derecha verás el carril del flujo de trabajo: **Escribir ✓ compila**,
después **Probar**, **Simular** y **Desplegar**. Muestra en qué punto está tu
proyecto, y puedes hacer clic en cada paso para ir a él.

## Probar {#test}

Las pruebas comprueban que el contrato hace lo que debe, en una fracción de segundo y
sin blockchain.

1. Haz clic en **Probar** en el carril del flujo de trabajo. Se abre la página
   **Pruebas** y ejecuta las pruebas del proyecto. Las tres pruebas pasan:
   - _records each tip per sender and in total_
   - _pays the unpaid tips to the creator on withdraw_
   - _ignores a withdraw from anyone but the creator_

   El carril ahora muestra **Probar ✓ 3 correctas**.

2. Haz clic en `tip-jar.test.ts` para abrirlo.

3. Mira la primera prueba. Envía transacciones a un contrato recién desplegado y
   después comprueba el resultado:

   ```ts
   it("records each tip per sender and in total", () => {
     const testbed = run([tip(1, ALICE, 2n), tip(2, BOB, 1n), tip(3, ALICE, 5n)]);

     expect(testbed.getContractMapValue(TIPS_BY_SENDER, ALICE)).toBe(7n * SIGNA);
     expect(testbed.getContractMapValue(TIPS_BY_SENDER, BOB)).toBe(1n * SIGNA);
     expect(testbed.getContractMemoryValue("totalTips")).toBe(8n * SIGNA);
   });
   ```

   Alice da 2 y luego 5 SIGNA, Bob da 1: el total de Alice es 7 y la hucha tiene 8.

4. **Intenta romperla.** Cambia `7n * SIGNA` por `6n * SIGNA` y haz clic en
   **Ejecutar** otra vez. La prueba falla y muestra el valor que el contrato guarda
   realmente. Vuelve a dejarlo como estaba.

:::tip
Tras una ejecución, Studio muestra los valores del contrato junto al código de la
prueba ("showing values from: …"). Suele ser la forma más rápida de ver qué ha salido
mal.
:::

## Simular {#simulate}

El simulador ejecuta el contrato en una blockchain de mentira, bloque a bloque, para
que puedas verlo trabajar.

1. Haz clic en **Simular** en el carril del flujo de trabajo. El escenario
   `tip-jar.scenario.json` ya está seleccionado. Contiene cuatro transacciones: Alice
   (cuenta 1001) da 2 SIGNA en el bloque 1, Bob (1002) da 1 SIGNA en el bloque 2,
   Alice da 5 SIGNA en el bloque 3, y en el bloque 4 el creador (555) envía el mensaje
   de retirada.
2. Haz clic en **▶ Iniciar**. El contrato procesa las transacciones del bloque 1
   hasta que termina la ronda; el estado indica **finalizado**.
3. Abre **Estado del contrato → Variables** a la derecha. `totalTips` y `unpaidTips`
   muestran ahora la primera propina de Alice: `200000000`, es decir, 2 SIGNA en
   planck, la unidad más pequeña (1 SIGNA = 1_0000_0000).
4. Haz clic en **⛏ Siguiente bloque** para forjar el bloque 2 y luego en **▶ Iniciar**
   para ejecutarlo. Haz lo mismo con los bloques 3 y 4, y observa las variables tras
   cada bloque.
5. Comprueba el resultado: `totalTips` vale `800000000` (8 SIGNA) y `unpaidTips` vale
   `0`, porque el creador cobró las propinas en el bloque 4.
   La pestaña **Mapas** muestra el mapa `TIPS_BY_SENDER` (`key1 1`): Alice (1001)
   dio `700000000` en total, Bob (1002) `100000000`.
6. Haz clic en **⛏ Siguiente bloque** una vez más y abre **Estado del libro mayor**:
   el pago que envió el contrato llega con este bloque. La cuenta del creador (555)
   empezó con 100 SIGNA, pagó 0,25 SIGNA por la solicitud de retirada y recibió los
   8 SIGNA de propinas, así que ahora tiene 107,75 SIGNA (`10775000000` planck).

Para detenerte en una línea concreta, haz clic en su número de línea para poner un
punto de interrupción, y usa **Paso** para recorrer el código sentencia a sentencia.
**⟳ Restablecer** empieza de nuevo.

## Desplegar {#deploy}

Desplegar publica el contrato en la blockchain de Signum. **Un contrato desplegado no
se puede modificar**, así que despliega siempre primero en Testnet.

1. Haz clic en **Conectar billetera**, abajo a la izquierda, y elige **Conectar a
   Testnet**. Confirma la conexión en XT Wallet, que debe estar configurada con un nodo
   de Testnet.
2. Haz clic en **Desplegar** en el carril del flujo de trabajo. La página de despliegue
   muestra un **Resumen del contrato**: el tamaño del código y la comisión mínima para
   desplegar.
3. En **Ajustes de despliegue**, deja los valores como están: el importe de activación
   viene del contrato (0,25 SIGNA) y la comisión de la transacción es la mínima
   necesaria.
4. Haz clic en **Desplegar contrato** y confirma la transacción en XT Wallet.
5. Studio muestra **¡Despliegue completado!** con el id de la transacción. La flecha
   junto a él abre la transacción en el explorador de Testnet; **Inspeccionar** abre
   el contrato en el inspector de Studio. El contrato entra en funcionamiento cuando la
   transacción se incluye en un bloque, normalmente en pocos minutos.

Para probarlo, envía una propina a tu contrato desde XT Wallet: cualquier importe
superior a 0,25 SIGNA.

:::caution
Mainnet usa SIGNA reales. Despliega ahí solo cuando hayas probado el contrato a fondo,
también en Testnet.
:::

## Resultado {#result}

Has llevado un contrato por los cuatro pasos: lo has leído y compilado, has demostrado
su comportamiento con pruebas, lo has visto ejecutarse bloque a bloque en el simulador
y lo has desplegado en Testnet.

## Siguientes pasos {#next}

- [Conceptos de Signum y AT para desarrolladores](/es/start-here/concepts/): qué son
  realmente la activación, las comisiones, los mensajes y los mapas.
- [Escribir código](/es/guides/writing-code/): el editor, la compilación, el linter y
  el análisis de gas.
- [Pruebas](/es/guides/testing/): cómo escribir tus propias pruebas.
- [Simulación y depuración](/es/guides/simulating/): escenarios, puntos de
  interrupción y el inspector.
- [Despliegue](/es/guides/deploying/): parámetros, despliegue por referencia y
  contratos grandes.
