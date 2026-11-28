---
title: Signum Sandbox
description: "Ejecuta una cadena Signum real en tu propio ordenador: despliega y llama a contratos gratis, con bloques a demanda."
---

## Para qué sirve {#what-this-is-for}

El [Signum Sandbox](https://github.com/signum-network/signum-sandbox) es un nodo
completo de Signum que se ejecuta en tu propio ordenador, en una cadena privada propia.
Nada de lo que hay en ella vale nada, así que puedes desplegar, llamar y romper
contratos tantas veces como quieras, y tú decides cuándo se genera el siguiente
bloque.

Úsalo entre el simulador y Testnet:

| | Simulador | Sandbox | Testnet |
|---|---|---|---|
| Se ejecuta | en Studio | en tu ordenador | en la red pública de pruebas |
| Bloques | un clic por bloque | un clic por bloque, o automático | aproximadamente cada 4 minutos |
| SIGNA | inventados en el escenario | forjados por ti, todos los que necesites | de un faucet |
| Es un nodo real | no | sí: transacciones reales, API real | sí |

El simulador es el lugar para recorrer el código paso a paso. El Sandbox es el lugar
para comprobar que el contrato se comporta bien en un nodo real, con transacciones
reales, una billetera real y el flujo de despliegue real, sin esperar bloques ni pedir
SIGNA a un faucet.

## Cómo funciona {#how-it-works}

- **Una red simulada.** El nodo del Sandbox llama a su red `Signum-LOCAL-MOCK` y no se
  comunica con ningún otro nodo. Su cadena vive solo en tu ordenador.
- **Tú forjas los bloques.** La consola del Sandbox tiene un botón **Forge** que genera
  el siguiente bloque al instante y un interruptor **auto** que sigue forjando a
  intervalos. Cada bloque paga 10.000 SIGNA a quien lo forja, y así es como tus cuentas
  consiguen fondos.
- **Studio lo ve como un nodo de testnet.** Responde en `http://localhost:6876`, la
  dirección que el inspector de Studio llama **Testnet local**. Tu billetera se conecta
  a él como a cualquier otro nodo.

## Instalar e iniciar {#install-and-start-it}

En macOS y Linux:

```bash
curl -fsSL https://github.com/signum-network/signum-sandbox/releases/latest/download/install.sh | sh
```

En Windows, en PowerShell:

```powershell
irm https://github.com/signum-network/signum-sandbox/releases/latest/download/install.ps1 | iex
```

Después, inícialo:

```bash
signum-sandbox
```

Responde con `Sandbox started successfully — open http://localhost:6876/`. Abre esa
dirección para acceder a la interfaz y la consola propias del Sandbox. Trae su propio
Java y no necesita permisos de administrador.

| Comando | Qué hace |
|---|---|
| `signum-sandbox` | inicia la cadena en segundo plano |
| `signum-sandbox stop` | la detiene |
| `signum-sandbox status` | muestra la versión y lo que dice el nodo |
| `signum-sandbox reset` | elimina la cadena y empieza de cero |
| `signum-sandbox update` | pasa a la última versión |

El nodo sigue funcionando cuando cierras el terminal, pero no tras cerrar sesión ni
tras reiniciar; vuelve a ejecutar `signum-sandbox` después. El
[README del Sandbox](https://github.com/signum-network/signum-sandbox#readme) tiene los
detalles.

## Crear una cuenta con fondos {#make-an-account-with-funds}

1. En la consola del Sandbox, abre **Accounts** y haz clic en **Create account**. El
   Sandbox muestra la frase de contraseña de la cuenta nueva.
2. Elige la cuenta como forjadora y haz clic en **Forge**. La recompensa del bloque la
   enriquece.

:::caution
Las frases de contraseña del Sandbox se guardan en texto plano en tu navegador, a
propósito: no protegen nada. No uses nunca una cuenta del Sandbox, ni su frase de
contraseña, en ningún otro sitio, y no traigas nunca al Sandbox una frase de
contraseña real.
:::

## Conectar XT Wallet al Sandbox {#connect-xt-wallet-to-the-sandbox}

Studio despliega a través de [XT Wallet](/es/guides/deploying/#connect-a-wallet), así
que XT tiene que conocer el nodo del Sandbox:

1. En XT Wallet, abre **Settings** → **Networks**.
2. En **Add Network Node**, introduce un **Name** (por ejemplo `Sandbox`), la
   **Network Node URL** `http://localhost:6876` y marca **It's a test network**.
3. Selecciona el nodo nuevo como red de XT.
4. Importa la cuenta del Sandbox en XT con **Import Account** y su frase de contraseña.

Como el nodo está marcado como red de pruebas, Studio lo trata como Testnet: haz clic en
**Conectar billetera** → **Conectar a Testnet** en Studio y la barra lateral muestra la
cuenta del Sandbox y su saldo.

:::tip
Es posible que tu navegador pregunte, la primera vez que Studio se comunica con
`localhost`, si Studio puede acceder a dispositivos de tu red local. Permítelo; de lo
contrario, Studio no puede ver el Sandbox.
:::

## Desplegar en el Sandbox {#deploy-to-the-sandbox}

Despliega exactamente como se describe en [Despliegue](/es/guides/deploying/#deploy): la
página de despliegue usa el nodo al que está conectada tu billetera, que ahora es el
Sandbox.

Tras **Transmitiendo**, la transacción de despliegue espera un bloque. En el Sandbox,
ese bloque llega cuando tú lo generas: haz clic en **Forge** en la consola del Sandbox
(o activa **auto**). El contrato aparece entonces en la pestaña **Contracts** de la
consola y el paso **Desplegar** del carril del flujo de trabajo cuenta el despliegue.

## Observar el contrato {#watch-the-contract}

Hay dos lugares donde ver un contrato en el Sandbox:

- **El inspector de Studio.** Haz clic en **Inspeccionar** en el mensaje de éxito del
  despliegue, o añade el contrato a una lista de seguimiento con la red **Testnet
  local**. Obtienes el Label Map, de modo que la pila de datos muestra los nombres de tus
  variables. Consulta
  [Inspeccionar un contrato desplegado](/es/guides/simulating/#inspect-a-deployed-contract).
- **La pestaña Contracts del Sandbox.** Abre allí un contrato para ver su memoria, sus
  mapas y su actividad, actualizados con cada bloque.

Un contrato solo se ejecuta cuando le llega una transacción con al menos su importe de
activación, y solo cuando se forja un bloque. Así que, después de enviarle algo, forja un
bloque, luego otro, y vuelve a mirar.

## Llamar al contrato {#call-the-contract}

El panel **Send** del Sandbox puede enviar a un contrato su importe de activación más
argumentos, sin escribir ningún código. Consulta
[Llamar a contratos](/es/guides/calling-contracts/#from-the-sandbox).

## Empezar de nuevo {#start-over}

`signum-sandbox reset` elimina la cadena: los saldos de las cuentas, los contratos y las
transacciones desaparecen, y el siguiente inicio comienza con una cadena vacía. Las
frases de contraseña de las cuentas permanecen en tu navegador y en XT, así que forja un
bloque para volver a dotarlas de fondos.
