---
title: Alojamiento propio
description: "Ejecuta SmartC Studio en tu propio ordenador o servidor, con npx o Docker."
---

## Para qué sirve {#what-this-is-for}

SmartC Studio suele funcionar en
[smartc-studio.signum-network.dev](https://smartc-studio.signum-network.dev). También
puedes ejecutar el mismo Studio por tu cuenta: en tu propio ordenador, para no depender
del sitio alojado, o en un servidor para tu equipo.

## Cómo funciona {#how-it-works}

- **Solo se sirven archivos.** Studio es una página web que funciona por completo en tu
  navegador. Quien la sirve, el sitio alojado o tu propio ordenador, solo entrega sus
  archivos y nunca ve tus proyectos.
- **Los proyectos viven en el navegador, por dirección.** Tu navegador guarda los
  proyectos y los ajustes por separado para cada dirección. Los proyectos que creas en
  `http://localhost:6880` no aparecen en el Studio alojado ni en otro puerto, y al
  revés. Para mover proyectos, usa la exportación e importación en ZIP o la
  sincronización con GitHub; consulta
  [Respaldar y mover proyectos](/es/guides/projects-and-files/#back-up-and-move-projects).
- **Siempre el mismo puerto.** Las dos formas de abajo usan el puerto 6880, así que ves
  los mismos proyectos uses la que uses.
- **Nodos y monederos como siempre.** El Studio alojado por ti habla con los mismos
  nodos de Signum y con tu monedero igual que el alojado.

## Ejecutarlo con npx {#run-it-with-npx}

Necesitas Node.js 20 o posterior.

```bash
npx @smartc-studio/studio
```

Studio se abre en tu navegador en `http://localhost:6880`. Detenlo con Ctrl+C.

| Opción | Hace |
|---|---|
| `--port <n>` | usa otro puerto (o `PORT`) |
| `--host <addr>` | escucha en otra dirección (o `HOST`) |
| `--no-open` | no abre el navegador |

## Ejecutarlo con Docker {#run-it-with-docker}

```bash
docker run -d --name smartc-studio -p 127.0.0.1:6880:8080 --restart unless-stopped ghcr.io/ohager/smartc-studio
```

Después abre `http://localhost:6880`. El contenedor solo sirve los archivos de Studio,
así que no necesita ningún volumen: tus proyectos se quedan en el navegador.

Para construir la imagen tú mismo, desde una copia del
[repositorio](https://github.com/ohager/signum-smartc-scd):

```bash
docker compose -f apps/studio/docker/compose.yml up -d --build
```

## Acceder desde otros equipos {#reach-it-from-other-machines}

Por defecto, las dos formas solo escuchan en tu propio ordenador. Para abrir Studio a tu
red, inicia npx con `--host 0.0.0.0` o publica el puerto del contenedor sin
`127.0.0.1:`. Después pon HTTPS delante, por ejemplo con un proxy inverso: los
navegadores solo ofrecen algunas funciones que Studio necesita, como el portapapeles y
la criptografía, a páginas seguras, y el HTTP simple solo cuenta como seguro en
`localhost`.

## Con el asistente de IA {#with-the-ai-assistant}

Si no se le indica otra cosa, el relay solo acepta el Studio alojado. El diálogo
Conectar detecta que Studio funciona en otra dirección y añade `--allow-origin` a los
comandos que muestra. Consulta
[Puerto y orígenes](/es/guides/ai-assistant/#port-and-origins).

## Actualizar {#update}

- **npx:** inícialo una vez con `npx @smartc-studio/studio@latest`.
- **Docker:** ejecuta `docker pull ghcr.io/ohager/smartc-studio`, elimina el contenedor
  con `docker rm -f smartc-studio` y vuelve a iniciarlo con el comando `docker run` de
  arriba.

Tus proyectos no se ven afectados: viven en el navegador.
