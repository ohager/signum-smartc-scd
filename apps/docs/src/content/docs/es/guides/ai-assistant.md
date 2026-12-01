---
title: Asistente de IA
description: Deja que un agente de programación como Claude Code trabaje en tus proyectos mientras tú lo observas y mantienes el control.
---

## Para qué sirve {#what-this-is-for}

Dejar que un agente de programación como Claude Code o Codex escriba, pruebe y corrija
tu contrato por ti, dentro de SmartC Studio, mientras ves cada cambio y puedes
detenerlo o deshacerlo en cualquier momento.

## Cómo funciona {#how-it-works}

El agente habla MCP con un pequeño relay local, `@smartc-studio/mcp`, y el relay reenvía cada llamada a herramienta a la pestaña de Studio que conectaste. Ves lo que hace, puedes tomar el control en cualquier momento y puedes deshacer cualquier ronda de su trabajo con un clic.

Tres ideas sostienen el resto de esta guía:

- **Rondas.** El asistente trabaja en rondas. Mientras una ronda se ejecuta, el
  proyecto está bloqueado para ti; cuando termina, recuperas el proyecto.
- **Tú mandas.** Tú permites la conexión, puedes tomar el control en cualquier momento y
  puedes restaurar el proyecto a como estaba antes de cualquier ronda.
- **Nunca dinero.** El asistente no tiene herramientas para billeteras, frases de
  contraseña, cuentas ni despliegue. Eso sigue siendo cosa tuya.

## Qué puede y qué no puede hacer el asistente {#what-the-assistant-can-and-cannot-do}

El asistente puede leer y editar archivos del proyecto, compilar, pasar el linter, analizar el gas y ejecutar pruebas. Solo escribe en los tipos de archivo de un proyecto (`.smart.c`, `.test.ts`, `.ts`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.md`) y solo dentro de tu espacio de trabajo de Studio.

También puede:

- **Crear, eliminar, mover y renombrar carpetas y archivos** dentro de un proyecto. No puede crear, eliminar ni renombrar proyectos enteros (sí puede crear uno nuevo) y no puede mover nada entre proyectos. Un proyecto mantiene un solo contrato: se rechaza un renombrado que añadiría un segundo `.smart.c`.
- **Escribir y ejecutar escenarios.** Los archivos de escenario que el simulador no puede leer se rechazan cuando el asistente los escribe. `run_scenario` ejecuta un escenario contra el contrato del proyecto en segundo plano, con el mismo simulador que el depurador, e informa por bloque del estado del contrato, el saldo y las transacciones emitidas, además de las variables finales y el libro mayor. Nunca toca tu sesión del depurador.
- **Sincronizar con GitHub** en los proyectos que vinculaste: comprobar el estado, hacer pull y push. Un pull solo se completa cuando no tiene conflictos; los conflictos los resuelves tú con **Pull** en el menú del proyecto. Cada push abre un diálogo de confirmación con los archivos modificados y el mensaje de commit, que puedes editar; **Denegar** o cerrar el diálogo detiene el push. El token de GitHub se queda en tu navegador y el asistente nunca lo ve. Consulta [Sincronización con GitHub](/es/guides/github-sync/).

Todo esto forma parte de la ronda del asistente: Restaurar también deshace los cambios de carpetas y un pull, incluido el vínculo con GitHub, de modo que el siguiente push no revierte GitHub. Restaurar no puede deshacer un push; ya está en GitHub.

Nunca puede tocar billeteras, frases de contraseña, cuentas ni redes, y no puede desplegar. Esas herramientas no existen, así que no se pueden invocar, por mucho que se le indique a un agente. Restaurar una ronda es cosa tuya, no del agente.

El relay escucha solo en `127.0.0.1`. Solo pueden conectarse a él los orígenes propios de Studio; los orígenes localhost solo cuando el relay se ejecuta con `--dev`.

## Configuración {#setup}

La forma más rápida: abre el diálogo Conectar en Studio (icono del asistente, arriba a la derecha). Muestra estos pasos para Claude Code, Codex y otros agentes, con los comandos ya rellenados para tu puerto, listos para copiar.

**Claude Code:** un solo comando instala la [skill signum-smartc](https://github.com/ohager/signum-smartc-skill) junto con el relay, como plugin:

```sh
claude plugin install signum-smartc --marketplace ohager/signum-smartc-skill
```

Reinicia Claude Code. `/plugin` mantiene al día la skill y el relay. En Claude Code anterior a la 2.1.275, ejecuta primero `claude plugin marketplace add ohager/signum-smartc-skill` y luego `claude plugin install signum-smartc@signum`. Un relay que registraste a mano con el comando por defecto (`claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp`) sigue funcionando; Claude Code omite la copia idéntica del plugin. Un relay registrado a mano con otros argumentos no es idéntico: elimínalo primero con `claude mcp remove smartc-studio --scope user`, o el agente verá dos relays. El relay del plugin usa el puerto por defecto y el Studio alojado; para cualquier otra cosa, usa los pasos manuales de abajo (el diálogo Conectar cambia a ellos por sí mismo).

**Codex, otros agentes, o un puerto u origen personalizado:**

1. Registra el relay en tu agente.

   Claude Code:

   ```sh
   claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Codex:

   ```sh
   codex mcp add smartc-studio -- npx -y @smartc-studio/mcp
   ```

   Otros clientes MCP:

   ```json
   { "mcpServers": { "smartc-studio": { "command": "npx", "args": ["-y", "@smartc-studio/mcp"] } } }
   ```

2. Instala la skill signum-smartc. Le enseña al agente el lenguaje SmartC y el flujo de pruebas, con lo que los resultados mejoran mucho. Un solo comando la instala en Claude Code, Codex y los demás agentes que encuentre:

   ```sh
   npx skills add ohager/signum-smartc-skill -g
   ```

3. Reinicia tu agente para que cargue ambos.

**Windows:** en Windows nativo (no WSL), los agentes no pueden iniciar `npx` directamente como servidor MCP. Envuélvelo en `cmd /c`, p. ej. `claude mcp add --scope user smartc-studio -- cmd /c npx -y @smartc-studio/mcp` o `codex mcp add smartc-studio -- cmd /c npx -y @smartc-studio/mcp`, y `"command": "cmd", "args": ["/c", "npx", "-y", "@smartc-studio/mcp"]` en las configuraciones JSON. Si el relay del plugin no se inicia en Windows, desactívalo en `/mcp` y registra el relay de esta manera.

Requiere Node 20 o posterior. Actualiza el relay con `npx @smartc-studio/mcp@latest`.

## Conectar y permitir {#connect-and-allow}

1. Inicia tu agente. Inicia el relay por sí mismo.
2. En Studio, haz clic en el icono del asistente, arriba a la derecha, y elige **Conectar asistente**. El puerto por defecto es `6890`. Un punto en el icono indica el estado de la conexión: verde cuando está conectado, parpadeando mientras conecta, rojo cuando algo requiere tu atención.
3. Studio muestra el nombre del agente que quiere acceso. Haz clic en **Permitir**.

Studio y el relay permanecen conectados hasta que hagas clic en **Desconectar** o cierres la pestaña.

### Puerto y orígenes {#port-and-origins}

Usa otro puerto con `--port <n>` o `SMARTC_STUDIO_PORT`, e introduce el mismo puerto en el diálogo Conectar. Los puertos 6876 y 6877 están reservados. Si alojas Studio tú mismo, permite su origen con `--allow-origin <origin>` (repetible):

```toml
[mcp_servers.smartc-studio]
command = "npx"
args = ["-y", "@smartc-studio/mcp", "--allow-origin", "https://studio.example.com"]
```

## Trabajar con el asistente {#working-with-the-assistant}

### Rondas y bloqueo {#rounds-and-the-lock}

Una **ronda** empieza con la primera llamada de escritura del asistente en un proyecto y termina tras 60 segundos sin ninguna llamada dirigida a ese proyecto. Studio guarda tus archivos abiertos y crea un punto de control cuando empieza una ronda.

Mientras una ronda se ejecuta, el proyecto está bloqueado: un banner dice "El asistente de IA está trabajando en este proyecto" y los editores son de solo lectura. Dos proyectos ejecutan dos rondas independientes, y todos los demás proyectos siguen libres para editar.

### Tomar el control {#take-over}

**Tomar el control**, en el banner, termina la ronda de inmediato y libera los editores. La siguiente escritura del asistente se rechaza con una indicación de volver a leer los archivos antes de escribir de nuevo.

### Modo seguimiento {#follow-mode}

El interruptor **Seguir** del banner (activado por defecto) abre los archivos que el asistente cambia en el proyecto que estás viendo, se desplaza al primer cambio y lo resalta. Si estás en otro proyecto, Studio no te lleva a la fuerza; en su lugar, un punto en la barra lateral marca el archivo modificado.

### Marcas en el margen {#gutter-markers}

Después de una ronda, el editor marca las líneas respecto al punto de control creado al inicio de la ronda: las líneas nuevas en verde, las modificadas en azul y las eliminadas en rojo. Haz clic en una marca para ver el texto anterior. Las marcas permanecen hasta que termine la siguiente ronda de ese proyecto.

### Actividad, Restaurar y Deshacer restauración {#activity-restore-and-undo-restore}

Abre **Actividad** en el estado de la conexión para ver lo que hizo el asistente, agrupado por rondas, con el resultado de cada llamada (compilación, pruebas, linter, gas). **Ver cambios** muestra una comparación de un archivo escrito.

**Restaurar al estado previo a esta ronda** devuelve el proyecto a su estado al inicio de esa ronda. Los archivos creados después se eliminan y los eliminados vuelven. Restaurar una ronda más antigua también descarta las rondas posteriores del asistente en ese proyecto, y Studio lo indica; los archivos modificados desde la ronda se enumeran antes de que confirmes. Restaurar crea primero un punto de control, de modo que el aviso ofrece **Deshacer restauración**, y la ronda conserva un botón **Deshacer restauración** hasta que vuelvas a restaurar ese proyecto. Deshacer crea su propio punto de control, así que puede rehacerse. Tras una restauración o un deshacer, la siguiente escritura del asistente falla con `user_took_over`, de modo que vuelve a leer primero los archivos.

El registro de actividad vive en memoria durante la sesión; solo persisten los puntos de control.

## Diagnóstico del editor sin un agente {#editor-diagnostics-without-an-agent}

Studio revisa tus archivos `.smart.c` en el editor incluso cuando no hay ningún asistente conectado:

- El **linter** señala comprobaciones de remitente ausentes, envíos sin comprobación de saldo, bucles sin límite, un `switch` sin `default:`, un `#pragma version` ausente o distinto, un `#pragma optimizationLevel` ausente, un manejador `catch` ausente, fallos que se repiten a través de `catch` y parámetros de despliegue sobrescritos antes de `main`.
- El análisis de **gas** compara el coste del peor caso con `activationAmount` y sugiere un valor que lo cubra. Se ejecuta al pulsar **Compilar** o **Comprobar gas**.

El asistente usa las mismas comprobaciones mediante sus herramientas `lint` y `analyze_gas`.

## Solución de problemas {#troubleshooting}

**Puerto ocupado / `another_session_connected`.** Otro relay (por ejemplo de una segunda sesión de agente) ya tiene el puerto, así que las llamadas de tu agente fallan con `another_session_connected`. Cierra la otra sesión o dale a esta otro puerto con `--port` e introdúcelo en el diálogo Conectar. Un relay ocupado reintenta cada 3 segundos y toma el puerto por sí mismo cuando termina la otra sesión.

**Relay o Studio desactualizado / `protocol_mismatch`.** El relay y Studio hablan versiones de protocolo distintas. Si Studio dice que el relay está desactualizado, ejecuta `npx @smartc-studio/mcp@latest` y reinicia tu agente. Si te pide que recargues, recarga la pestaña de Studio.

**Aviso de permiso de red local del navegador (por confirmar).** Una página en `https://` que se conecta a `ws://127.0.0.1` puede hacer que algunos navegadores pidan permiso para acceder a dispositivos de tu red local. Permítelo. El comportamiento en Chrome, Firefox, Safari y Brave aún se está comprobando.

**Studio no pudo llegar al relay.** Comprueba que tu agente se esté ejecutando, que el puerto coincida y que el origen de Studio esté permitido (`--allow-origin` para un Studio alojado por ti).

**Otra pestaña tomó el control.** Solo una pestaña de Studio está conectada a la vez. Abre el menú del asistente (arriba a la derecha) en la pestaña que quieras, elige **Conectar asistente** y confirma **Tomar el control**.
