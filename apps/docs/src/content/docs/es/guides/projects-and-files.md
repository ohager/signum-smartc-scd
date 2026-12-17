---
title: Proyectos y archivos
description: Crea, organiza, respalda e importa proyectos y sus archivos.
---

## Para qué sirve {#what-this-is-for}

Todo lo que creas en SmartC Studio vive en un **proyecto**: el contrato, sus pruebas,
escenarios, notas y el ensamblador compilado. Esta guía muestra cómo crear proyectos,
trabajar con sus archivos y mantener una copia de seguridad.

## Cómo funciona {#how-it-works}

- **Un proyecto, un contrato.** Un proyecto contiene exactamente un contrato
  `.smart.c`, además de los archivos que le pertenecen. Si un proyecto llega a tener
  un segundo contrato, el carril del flujo de trabajo indica que se ignora.
- **Todo se queda en tu navegador.** Los proyectos se guardan en el almacenamiento de
  este navegador, no en un servidor. No se sube nada a menos que vincules el proyecto
  con GitHub o despliegues el contrato.
- **Tu navegador no es una copia de seguridad.** Si borras los datos del sitio, cambias
  de navegador o usas una ventana privada, tus proyectos no estarán. Descarga un ZIP de
  todo lo que te importe, o mantenlo sincronizado con GitHub.

:::caution
SmartC Studio está en beta. Aún pueden producirse cambios en la forma de guardar los
proyectos. Exporta tus proyectos con regularidad.
:::

## Crear un proyecto {#create-a-project}

Haz clic en **Nuevo proyecto** en la página de inicio (o en **+** junto a
**Proyectos** en la barra lateral) y elige un **Tipo de proyecto**:

| Tipo de proyecto                                    | Qué obtienes                                                                                       |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **Empezar con un ejemplo (Tip Jar)**                | Un contrato pequeño y comentado, con pruebas y un escenario: el que usa la [guía rápida](/es/quick-start/) |
| **Crear nuevo contrato inteligente**                | Un contrato inicial con la estructura habitual: un bucle de transacciones y un `switch` sobre el código de método |
| **Inspeccionar contrato(s) inteligente(s)**         | Una lista de seguimiento para examinar contratos que ya están en la cadena, sin ningún código      |
| **Importar desde GitHub** | Un proyecto a partir de una carpeta de un repositorio de GitHub, vinculado para pull y push — consulta [Sincronización con GitHub](/es/guides/github-sync/) |

El nombre que introduces pasa a ser el nombre del proyecto. Los nombres de proyecto
son únicos; si el nombre ya está en uso, Studio añade un número.

## Trabajar con archivos {#work-with-files}

Abre un proyecto en la barra lateral para ver sus archivos. El menú de una carpeta
ofrece:

- **Añadir archivo**: un contrato nuevo (`.smart.c`), un escenario
  (`.scenario.json`), una prueba (`.test.ts`), una lista de seguimiento de inspección,
  un Label Map o una nota en Markdown (`.md`).
- **Nueva carpeta**, para agrupar archivos, por ejemplo las pruebas en `tests/`.
- **Subir archivo(s)…**, **Importar ZIP…** e **Importar carpeta…** para traer archivos
  de tu ordenador.
- **Descargar (zip)**, para guardar la carpeta con todos sus archivos.

Los archivos se pueden renombrar y eliminar desde su propio menú. Eliminar no se puede
deshacer.

Todos los editores tienen las mismas acciones de archivo en su barra de herramientas:

| Acción              | Atajo (Windows/Linux)                         | Atajo (Mac)                          |
| ------------------- | --------------------------------------------- | ------------------------------------ |
| Guardar             | <kbd>Ctrl</kbd>+<kbd>S</kbd>                  | <kbd>⌘</kbd><kbd>S</kbd>             |
| Descargar archivo   | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> | <kbd>⇧</kbd><kbd>⌘</kbd><kbd>S</kbd> |
| Formatear documento | <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>  | <kbd>⇧</kbd><kbd>⌥</kbd><kbd>F</kbd> |

La barra de herramientas muestra **Todo guardado** cuando no quedan cambios sin
guardar.

Consulta [Tipos de archivo](/es/reference/file-types/) para saber para qué sirve cada
archivo.

## Respaldar y mover proyectos {#back-up-and-move-projects}

- **Respaldar:** usa **Descargar (zip)** en la carpeta del proyecto. Guarda el ZIP en
  un lugar seguro.
- **Restaurar o mover a otro navegador:** haz clic en **Importar** en la página de
  inicio (o en el icono de subida junto a **Proyectos**) y elige el ZIP.
- **Mantenerlo en GitHub:** vincula el proyecto con una carpeta de un repositorio de
  GitHub y sube tus cambios. Consulta [Sincronización con GitHub](/es/guides/github-sync/).

## La página de inicio {#the-home-page}

La página de inicio muestra **Continúa donde lo dejaste** (los últimos archivos que
abriste), tus **Proyectos**, **Cómo funciona** (cada paso abre su parte de la guía
rápida) y los enlaces de **Aprender**, entre ellos esta documentación.
