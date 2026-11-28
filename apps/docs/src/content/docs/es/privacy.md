---
title: Privacidad
description: "SmartC Studio y esta documentación no recopilan nada sobre ti: sin cuentas, sin analítica, sin cookies, sin seguimiento."
---

**Resumen: no recopilamos nada.** SmartC Studio y esta documentación no tienen
cuentas de usuario, ni analítica, ni seguimiento, ni publicidad, ni cookies. Tus
proyectos se quedan en tu navegador. Esta página explica con detalle qué ocurre con
tus datos, para que puedas comprobarlo tú mismo.

_Última modificación: 28 de noviembre de 2026._

## Lo que se queda en tu navegador {#what-stays-in-your-browser}

Studio funciona por completo en tu navegador. Todo lo que creas o configuras se
guarda ahí, en el almacenamiento propio del navegador, y en ningún otro sitio:

- tus proyectos y archivos (IndexedDB para el contenido, localStorage para la lista de archivos);
- tus ajustes: tema de color, idioma, disposición, redes del inspector (localStorage);
- tu token de GitHub, si usas la [sincronización con GitHub](/es/guides/github-sync/) (localStorage).

Nada de esto se nos envía, porque no existe ningún "nosotros" al que enviarlo: Studio
no tiene servidor propio. Si borras los datos del sitio de Studio en tu navegador, se
elimina todo, así que exporta o sincroniza los proyectos que quieras conservar.

## Con quién habla tu navegador y por qué {#what-your-browser-talks-to-and-why}

Studio y esta documentación son sitios web estáticos. Como cualquier sitio web, los
sirve un host, y algunas funciones se comunican con servicios que tú eliges. Estos son
todos:

| Quién | Cuándo | Qué reciben |
|---|---|---|
| **Vercel** (aloja Studio y la documentación) | cuando cargas una página | tu dirección IP y los datos habituales de la petición (navegador, página), como cualquier servidor web. No usamos la analítica de Vercel y no miramos ni conservamos estos registros. |
| **Nodos de Signum** | cuando conectas una billetera, despliegas, inspeccionas un contrato o consultas despliegues | las peticiones correspondientes: el id de tu cuenta, ids de contratos, transacciones. Qué nodo se usa depende de ti: el de tu billetera, un nodo público por defecto (`europe.signum.network`, `europe3.testnet.signum.network`), uno propio o el [Sandbox](/es/guides/sandbox/) de tu ordenador. |
| **GitHub** (`api.github.com`) | solo si usas la sincronización con GitHub | tu token y el contenido del repositorio que subes o descargas. |
| **El relay del asistente de IA** | solo si conectas el [asistente de IA](/es/guides/ai-assistant/) | se ejecuta en tu propio ordenador (`127.0.0.1`); lo que reenvía depende de la herramienta de IA que le conectes. |

Las fuentes tipográficas van incluidas en Studio y en la documentación, así que ningún
servicio de fuentes ve tu visita. Los enlaces a otros sitios (el explorador de
bloques, GitHub, la documentación de Signum) solo te llevan allí cuando haces clic en
ellos.

## Tu billetera y tus frases de contraseña {#your-wallet-and-passphrases}

Tu billetera (XT Wallet) guarda tus claves; Studio nunca las ve. Studio prepara las
transacciones y la billetera te pide que las confirmes.

La única excepción es el despliegue de un contrato grande (de 8 a 10 KiB), que XT
Wallet no puede firmar. En ese caso, Studio envía la frase de contraseña que
introduces desde tu navegador directamente al nodo de Signum al que está conectada tu
billetera, y ese nodo firma la transacción. **Nunca** llega al host de Studio, no se
almacena y Studio no la registra.
Consulta [Adónde va tu frase de contraseña](/es/guides/deploying/#where-your-passphrase-goes).

## Los contratos inteligentes que despliegas {#the-smart-contracts-you-deploy}

Una blockchain es pública por diseño. Todo lo que despliegues en Signum, y cada
transacción que envíes, es visible para todos, para siempre, y no se puede borrar.
Es la naturaleza de la red, algo que Studio no puede cambiar.

## Preguntas {#questions}

Pregunta en los [issues de GitHub](https://github.com/ohager/signum-smartc-scd/issues)
del proyecto. Si esta política cambia, el cambio será visible en el historial público
del proyecto y se actualizará la fecha de arriba.
