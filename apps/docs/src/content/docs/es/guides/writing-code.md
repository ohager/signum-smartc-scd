---
title: Escribir código
description: "El editor SmartC: compilación, linter, análisis de gas y documentación al pasar el cursor."
---

## Para qué sirve {#what-this-is-for}

Escribir y revisar tu contrato: el editor SmartC te ayuda mientras escribes, compila el
contrato en el código que se ejecuta en la cadena y te avisa de los errores habituales
y de quedarte sin gas, antes incluso de desplegar.

## Cómo funciona {#how-it-works}

Escribes el contrato en **SmartC**, un dialecto de C para contratos inteligentes de
Signum. La blockchain no ejecuta SmartC directamente; ejecuta **ensamblador AT** (la
máquina virtual CIYAM AT). **Compilar** convierte tu archivo `.smart.c` en un archivo
ensamblador, `.asm`, junto a él.

Mientras escribes, Studio revisa el contrato de dos maneras:

- **Errores del compilador**: el código no compila. Se muestran como marcas rojas y en
  la barra de herramientas del editor.
- **Linter**: el código compila, pero tiene un punto débil conocido, como enviar SIGNA
  sin comprobar el saldo. Se muestran como advertencias, cada una con una pista para
  corregirlo.

El **análisis de gas** se ejecuta al pulsar **Compilar** o **Comprobar gas**, no mientras escribes: en contratos con bucles largos tarda unos segundos. Consulta [Dimensionar el importe de activación](#size-the-activation-amount).

El carril del flujo de trabajo, en la parte superior, muestra el resultado como
**Escribir ✓ compila** o el número de errores.

Para el lenguaje en sí (sintaxis, tipos, funciones integradas), consulta el
[repositorio de SmartC](https://github.com/deleterium/SmartC). En el editor, al pasar
el cursor sobre una función integrada se muestra su documentación.

## Escribir {#write}

- **El autocompletado** sugiere palabras clave, funciones integradas, tus propias
  funciones y variables, y campos de estructuras mientras escribes.
- **Pasar el cursor** sobre un nombre muestra qué es: una palabra clave de SmartC, una
  función integrada (con el `#include` que necesita, si lo hay) o dónde se declara tu
  variable o función.
- **Formatear documento** (<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>; en Mac,
  <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd>) ordena la sangría.

Un contrato nuevo (**Añadir archivo → Contrato SmartC**) parte de una plantilla con la
estructura que usan la mayoría de los contratos de Signum: los códigos de método como
`#define`, un bucle sobre las transacciones entrantes con `getNextTx()` y un `switch`
que despacha según el primer número del mensaje.

## Compilar {#compile}

Haz clic en **Compilar** en la barra de herramientas del editor, o pulsa
<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd> (en Mac, <kbd>⇧</kbd><kbd>⌘</kbd><kbd>C</kbd>).
El botón está desactivado mientras el contrato tenga un error de compilación.

La primera compilación crea el archivo `.asm`. Una compilación posterior lo
sobrescribe, así que Studio pregunta antes de reemplazarlo. Abre el archivo `.asm`
para ver el contrato compilado: sus páginas de código y de datos, la disposición de la
memoria, las etiquetas, el código máquina y el hash del código, además de la comisión
mínima y el importe de activación.

:::note
No edites el archivo `.asm` a mano salvo que sea lo que quieres: las ediciones
manuales se sobrescriben en la siguiente compilación.
:::

## Corregir advertencias del linter {#fix-lint-warnings}

El linter conoce los errores que cuestan dinero o bloquean contratos. Entre otras
cosas, señala:

- cambios de estado o pagos sin comprobar **quién envió** la transacción;
- `sendAmount` o `sendBalance` sin una **comprobación del saldo** previa;
- **bucles sin límite**;
- un `switch` sin `default:`, que acepta en silencio métodos desconocidos;
- un `#pragma version` ausente o distinto, y un `#pragma optimizationLevel` ausente;
- la falta de un **manejador `catch`**: tras un fallo fatal el contrato quedaría
  muerto, con su saldo bloqueado dentro;
- parámetros de despliegue que el código de nivel superior sobrescribe antes de que se
  ejecute `main`.

Cada advertencia incluye una pista, a menudo con el código exacto que hay que añadir.
Pasa el cursor sobre la marca para leerla.

## Dimensionar el importe de activación {#size-the-activation-amount}

Cada transacción dirigida a un contrato tiene que llevar al menos su
`#program activationAmount`; eso paga la ejecución del código. Si el peor caso cuesta
más, la ejecución se detiene a medias. El análisis de gas calcula el camino más caro
de cada manejador y avisa cuando el importe de activación no lo cubre:

> The worst case costs 0.32 SIGNA (handler `withdraw`), but activationAmount is 0.25 SIGNA.

La pista sugiere un valor (el peor caso redondeado hacia arriba a 0,01 SIGNA). Se
supone que los bucles se ejecutan un número fijo de veces; un bucle que se ejecute más
cuesta más. Para el modelo de costes en que se basa, consulta
[Conceptos de Signum y AT](/es/start-here/concepts/).

Pulsa **Comprobar gas** en la barra de herramientas del editor, o **Compilar**, para ejecutarlo. El resultado aparece en la barra de herramientas y, si el importe es demasiado bajo, como advertencia en la línea `#program activationAmount`. Editar el contrato lo borra; vuelve a comprobarlo cuando termines.

## Notas en Markdown {#notes-in-markdown}

Añade un archivo Markdown (**Añadir archivo → Markdown (.md)**) para notas, un README
o instrucciones para otras personas. El editor de Markdown resalta la sintaxis; no hay
vista previa.
