---
title: Sincronización con GitHub
description: "Mantén un proyecto sincronizado con una carpeta de un repositorio de GitHub: importar, hacer pull, resolver conflictos, hacer commit y push."
---

## Para qué sirve {#what-this-is-for}

Mantener un contrato en un repositorio de GitHub: compartirlo, respaldarlo, trabajar en
él con otras personas o tenerlo junto al resto de tu código, todo desde Studio.

## Cómo funciona {#how-it-works}

SmartC Studio puede mantener un proyecto sincronizado con una carpeta de un repositorio de GitHub. Importas un contrato desde GitHub, haces pull de los cambios de otras personas, resuelves conflictos y haces commit y push de los tuyos, todo desde el menú del proyecto. Nada se ejecuta fuera de tu navegador: Studio se comunica directamente con `api.github.com`.

Un proyecto de Studio está vinculado a **una carpeta** de **una rama**. **Pull** trae
lo que ha cambiado en GitHub y **Commit & Push** envía allí tus cambios. Dentro de
Studio no hay ramas ni pull requests.

## Un proyecto, un contrato {#one-project-one-contract}

Un proyecto de Studio es un contrato. En un repositorio, cada contrato vive en su propia carpeta, y esa carpeta lleva un pequeño archivo marcador, `.smartc-studio`. El marcador es lo que convierte una carpeta en un proyecto de Studio.

```json
{ "format": 1 }
```

- `format` es la versión del marcador. Si un repositorio tiene un formato más reciente del que tu Studio entiende, Studio dice "Este repositorio necesita una versión más reciente de Studio." y no lo toca. Las claves desconocidas del marcador se conservan cuando Studio lo reescribe.
- Un repositorio puede tener varios marcadores, es decir, varios proyectos (por ejemplo `contracts/token` y `contracts/vault`). Al importar, eliges uno.
- Los marcadores no pueden anidarse: una carpeta con marcador dentro de otra carpeta con marcador se rechaza.
- Si una carpeta con marcador contiene más de un `.smart.c`, solo se importa el primero (por ruta). Los demás se omiten y se informa de ello, y pull y push nunca los tocan en GitHub.

## Qué se sincroniza {#what-is-tracked}

Por debajo de la carpeta del marcador, Studio sincroniza estos archivos, solo como texto UTF-8:

`.smart.c`, `.asm`, `.scenario.json`, `.labels.json`, `.inspect.json`, `.ts`, `.md`

Los archivos `.asm` generados se sincronizan como cualquier otro archivo. Todo lo demás nunca se descarga ni se modifica: un README fuera de la carpeta, `package.json`, `.github/`, imágenes, binarios y cualquier archivo que no sea UTF-8 válido. Las carpetas vacías no se suben.

## El token de GitHub {#the-github-token}

Studio necesita un token de acceso personal de grano fino:

1. En GitHub, crea un token de grano fino y dale acceso a los repositorios que quieras sincronizar. Para un repositorio de una organización, elige la organización como **Resource owner**; puede que la organización tenga que aprobar el token.
2. Establece el permiso de repositorio **Contents: read and write**.
3. Pégalo en Studio cuando te lo pida.

El token se guarda en el `localStorage` de este navegador y solo se envía a `api.github.com`. Para cambiarlo u olvidarlo, abre "Token de GitHub…" en el menú del proyecto de un proyecto vinculado o en el diálogo de importación, o elige "Cambiar token" cuando un error diga que GitHub rechazó el token o le denegó el acceso. El asistente de IA no puede ver el token.

## Importar {#import}

En la lista de proyectos, elige "Importar desde GitHub", introduce `owner/repo` (o una URL de github.com) y una rama, y busca el repositorio. Studio enumera los proyectos (carpetas con marcador) que encuentra, con cuántos archivos se sincronizan y cuántos se omiten. Elige uno e impórtalo como proyecto nuevo.

La misma importación es también un tipo de proyecto en **Nuevo proyecto**: elige allí **Importar desde GitHub**. El campo de nombre fija el nombre del proyecto; empieza con el nombre de la carpeta (el del repositorio para la raíz) y puedes cambiarlo.

## Inicializar una carpeta {#initialize-a-folder}

Si el repositorio aún no tiene marcador, está vacío o tiene una carpeta existente que todavía puede recibir un marcador, elige una carpeta que inicializar (la raíz del repositorio también sirve). Studio te pide confirmación y después crea un commit en GitHub, "Initialize SmartC Studio project", que contiene solo el marcador. Si la carpeta ya tiene un marcador no válido, el commit lo sobrescribe, tras tu confirmación. Un marcador válido se deja como está. Tu token debe poder hacer push al repositorio.

## Vincular un proyecto existente {#link-an-existing-project}

Para un proyecto que empezaste en Studio, elige "Vincular con GitHub…" en el menú del proyecto y selecciona un repositorio, una rama y una carpeta: una carpeta de proyecto existente o una nueva que se inicializará. Vincular una carpeta sin marcador la inicializa primero, así que tu primer push es un segundo commit. Vincular también puede traer archivos y muestra lo que escribió y lo que omitió.

Si se cancela un diálogo de conflicto durante la vinculación, el proyecto queda vinculado pero necesita un pull para terminar.

### Otro contrato en el mismo repositorio {#another-contract-in-the-same-repo}

Para añadir un segundo contrato a un repositorio que ya contiene uno, por ejemplo `contracts/a`, vincula el proyecto nuevo y elige "Inicializar una carpeta nueva". Puedes escribir una carpeta que aún no existe: Studio sugiere una carpeta hermana de la del primer proyecto, con el nombre de tu proyecto (el proyecto "B" da `contracts/b`), y puedes editarla o elegir en su lugar una carpeta existente sin marcador. La carpeta debe ser una ruta relativa, no puede estar por encima ni por debajo de otra carpeta con marcador, y no puede ser un archivo de GitHub ni estar dentro de uno. Studio hace commit solo de `contracts/b/.smartc-studio` (GitHub crea la carpeta con él) y tu primer push añade allí los archivos de B; `contracts/a` no se toca. La importación se limita a las carpetas existentes y ofrece "Inicializar" siempre que al menos una carpeta existente pueda recibir un marcador.

Una insignia de estado muestra en qué punto estás: sincronizado, cambios locales, remoto por delante o ambos. Studio consulta GitHub cuando abres el proyecto y cuando la ventana recupera el foco, como máximo cada 30 segundos.

Para ver dónde está vinculado un proyecto, pasa el cursor sobre la insignia, abre el menú del proyecto o mira su tarjeta en la página de inicio: cada una muestra `owner/repo · branch · folder` (`/` es la raíz del repositorio). **Abrir en GitHub**, en el menú del proyecto, abre esa carpeta en github.com.

## Pull {#pull}

"Pull" trae lo que ha cambiado en GitHub.

- Un archivo cambiado en un solo lado se toma sin preguntar.
- Un archivo cambiado en ambos lados es un conflicto. Para cada uno, elige **Mía** o **Suya**, con una comparación de las dos versiones, y aplica.
- Justo después de un pull, "Deshacer pull" restaura tus archivos y el estado anterior del vínculo. Se rechaza si has editado archivos desde entonces.

## Push {#push}

"Commit & Push…" enumera tus cambios y te pide un mensaje de commit. El commit va directamente a la rama vinculada; en Studio no hay ramas ni pull requests.

- Si la rama avanzó en GitHub desde tu último pull, el push se detiene con "La rama avanzó en GitHub — haz pull primero." Haz pull, resuelve los conflictos que haya y vuelve a hacer push.
- Si un archivo local está en una ruta donde GitHub tiene un archivo que Studio omite, el push se rechaza y te pide que renombres tu archivo.

## El asistente {#the-assistant}

El asistente de IA puede comprobar el estado de la sincronización, hacer pull y push, pero nunca ve el token. Si no hay ningún token guardado, te pide que añadas uno aquí. Si GitHub rechaza el token o le deniega el acceso, por ejemplo porque puede leer el repositorio pero no escribir en él, el Studio muestra el mismo mensaje con "Cambiar token" y el asistente te pide que cambies el token.

- **Pull:** el asistente hace pull solo cuando no hay conflictos. Con conflictos no cambia nada; enumera los archivos y te pide que hagas pull y los resuelvas tú mismo.
- **Push:** cada push del asistente abre un diálogo con el destino, los archivos modificados y el mensaje de commit. Puedes editar el mensaje; **Denegar** o cerrar el diálogo detiene el push, y también lo detiene un diálogo que se quede abierto hasta que expire la llamada del asistente.
- **Deshacer:** un pull del asistente forma parte de su ronda, así que **Restaurar** devuelve los archivos y el vínculo. Un push está en GitHub y se queda ahí.

Mientras una ronda del asistente se ejecuta en un proyecto, tus propios pull y push están desactivados para él.

## Límites {#limits}

- Solo GitHub. Puede que otros hosts lleguen más adelante.
- Sin ramas ni pull requests en Studio; trabajas en la rama vinculada.
- Las carpetas vacías no se suben.
- Los repositorios muy grandes cuyo árbol GitHub trunca fallan con un mensaje.
- Un proyecto es un contrato (ver arriba).
