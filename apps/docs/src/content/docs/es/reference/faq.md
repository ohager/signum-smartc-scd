---
title: Preguntas frecuentes y solución de problemas
description: Respuestas a preguntas y problemas habituales.
---

## Proyectos y datos {#projects-and-data}

### ¿Dónde se guardan mis proyectos? {#where-are-my-projects-stored}

En este navegador, en este ordenador. No se sube nada a menos que vincules un proyecto
con GitHub o despliegues un contrato. Otro navegador, otro ordenador o una ventana
privada no verán tus proyectos. Consulta [Proyectos y archivos](/es/guides/projects-and-files/).

### ¿Cómo respaldo un proyecto? {#how-do-i-back-up-a-project}

Usa **Descargar (zip)** en la carpeta del proyecto, o mantén el proyecto sincronizado
con [GitHub](/es/guides/github-sync/). Para restaurarlo, usa **Importar** en la página
de inicio y elige el ZIP.

### Mis proyectos han desaparecido. {#my-projects-are-gone}

Borrar los datos del sitio del navegador (cookies y datos del sitio, o "borrar datos de
navegación" de todo el período) los elimina, y una ventana privada también, una vez
cerrada. Si tienes un ZIP o un vínculo con GitHub, impórtalos de nuevo. Haz copias de
seguridad con regularidad: Studio está en beta.

## Escribir y compilar {#writing-and-compiling}

### Compilar aparece en gris. {#compile-is-greyed-out}

El contrato tiene un error de compilación. La barra de herramientas del editor muestra
el mensaje y la línea está marcada en rojo. Corrígelo y el botón vuelve.

### El compilador acepta mi código, pero hay advertencias amarillas. {#the-compiler-accepts-my-code-but-there-are-yellow-warnings}

Son advertencias del linter: código que funciona pero tiene un punto débil conocido.
Pasa el cursor sobre la marca para ver el motivo y una corrección sugerida. Consulta
[Escribir código](/es/guides/writing-code/#fix-lint-warnings).

### ¿Cuál debería ser el importe de activación? {#what-should-the-activation-amount-be}

Al menos el coste de la transacción individual más cara. El análisis de gas avisa
cuando es demasiado bajo y sugiere un valor. Consulta
[Dimensionar el importe de activación](/es/guides/writing-code/#size-the-activation-amount).

## Pruebas y simulación {#testing-and-simulating}

### Mi prueba falla con valores que no espero. {#my-test-fails-with-values-i-dont-expect}

Mira los valores que se muestran al final de cada línea después de la ejecución y haz
clic en ellos para inspeccionarlos. Una causa habitual: el importe de la transacción no
incluye el importe de activación, así que el contrato nunca se ejecuta para ella. Los
importes están en planck (`1_0000_0000n` = 1 SIGNA).

### El simulador dice que la ronda terminó, pero no ocurre nada más. {#the-simulator-says-the-round-is-over-but-nothing-more-happens}

El contrato ha procesado el bloque actual. Haz clic en **⛏ Siguiente bloque** para
forjar el siguiente y luego en **▶ Iniciar**. Las transacciones solo llegan con el
bloque para el que están programadas.

### El contrato aún no ha enviado su pago. {#the-contract-hasnt-sent-its-payment-yet}

Los pagos que envía un contrato llegan con el siguiente bloque, tanto en el simulador
como en la cadena.

## Despliegue {#deploying}

### ¿Debo desplegar en Testnet o en Mainnet? {#should-i-deploy-to-testnet-or-mainnet}

Primero Testnet, siempre. Los SIGNA de Testnet son gratuitos y un contrato desplegado no
se puede modificar. Pasa a Mainnet cuando el contrato se haya probado y usado en
Testnet.

### Studio dice que esperaba otra red. {#the-studio-says-it-expected-another-network}

XT Wallet está conectada a un nodo de una red distinta de la que elegiste. Cambia el nodo
en XT Wallet o conecta con la otra red en Studio.

### Mi contrato no se encuentra justo después de desplegarlo. {#my-contract-isnt-found-right-after-deploying}

Existe cuando su transacción está en un bloque, normalmente en pocos minutos. El
inspector también lo indica, y **Reintentar** vuelve a comprobarlo.

### Mi contrato es demasiado grande para desplegarlo. {#my-contract-is-too-large-to-deploy}

Por encima de 10 KiB un contrato no se puede desplegar; hazlo más pequeño. Entre 8 y
10 KiB, XT Wallet no puede firmarlo y Studio necesita tu frase de contraseña. Consulta
[Contratos grandes](/es/guides/deploying/#large-contracts).

## Asistente de IA {#ai-assistant}

### El asistente no se conecta. {#the-assistant-wont-connect}

Comprueba que tu agente se esté ejecutando, que el puerto del diálogo Conectar coincida
con el del relay y que solo haya una pestaña de Studio conectada. La
[sección de solución de problemas](/es/guides/ai-assistant/#troubleshooting) de la guía
del asistente trata los mensajes de error.

## ¿Sigues atascado? {#still-stuck}

Informa de un problema o pregunta en
[GitHub](https://github.com/ohager/signum-smartc-scd/issues).
