---
title: Glosario
description: Los términos usados en SmartC Studio y en esta documentación.
---

**Cuenta** — Una identidad en la blockchain con un id (`S-…`, en Testnet `TS-…`) y un
saldo. La controla una frase de contraseña o, en el caso de un contrato, su código.

**Importe de activación** — Lo mínimo que debe llevar una transacción para que un
contrato se ejecute. Paga la ejecución del código. Se define con
`#program activationAmount`.

**AT (Automated Transaction)** — El nombre que da Signum a un contrato inteligente y a
la máquina virtual (CIYAM AT) que lo ejecuta.

**Ensamblador** — La forma compilada de un contrato, en instrucciones AT. El archivo
`.asm`.

**Bloque** — Un lote de transacciones añadido a la cadena, aproximadamente cada cuatro
minutos en Signum. En el simulador, los bloques solo existen cuando los forjas.

**Punto de interrupción** — Una línea donde el simulador se detiene para que puedas
mirar el estado del contrato.

**Hash del código** — Una huella del código compilado de un contrato. Los contratos con
el mismo código tienen el mismo hash del código.

**Compilar** — Convertir código fuente SmartC en ensamblador.

**Contrato** — Véase *contrato inteligente*.

**Creador** — La cuenta que desplegó un contrato.

**Pila de datos** — La memoria de un contrato: sus variables, ranura por ranura.

**Desplegar** — Publicar un contrato en la blockchain.

**Parámetro de despliegue** — Un valor que se escribe en la memoria de un contrato cuando
se despliega, como un propietario. Se marca en el Label Map.

**Comisión** — Lo que le cuesta una transacción al remitente, y se paga a la red.

**Forjar** — Producir un bloque. En el simulador: **⛏ Siguiente bloque**.

**Gas** — Nombre informal del coste de ejecutar un contrato, contado en pasos.

**Inspector** — La parte de Studio que muestra el estado en vivo de los contratos
desplegados.

**Label Map** — Un archivo `.labels.json` que da nombre a las ranuras de memoria y a las
claves de mapa de un contrato y les asigna formatos.

**Libro mayor** — El registro de cuentas, saldos y transacciones; en el simulador, el
simulado.

**Lint** — Comprobaciones automáticas de puntos débiles conocidos en código que compila.

**Mainnet** — La red de Signum donde los SIGNA tienen valor real.

**Mapa** — El almacenamiento clave/clave/valor de un contrato, legible desde fuera.

**Mensaje** — Datos adjuntos a una transacción. Para los contratos suele ser un código
de método y argumentos.

**Código de método** — El número al principio de un mensaje que le indica al contrato
qué hacer.

**Frase de contraseña** — Las palabras secretas que controlan una cuenta.

**Planck** — La unidad más pequeña de SIGNA: 1 SIGNA = 100 000 000 planck.

**Ronda** — Una ejecución de un contrato, desde que despierta hasta que termina o se
detiene. También: un lote de trabajo del asistente de IA.

**Escenario** — Una lista de transacciones para el simulador (`.scenario.json`).

**SIGNA** — La moneda de Signum.

**Signum** — La blockchain en la que se ejecutan los contratos SmartC.

**Simulador** — La parte de Studio que ejecuta un contrato en una cadena simulada.

**Contrato inteligente** — Un programa que vive en la blockchain, en una cuenta propia, y
se ejecuta cuando le llegan transacciones.

**SmartC** — El lenguaje parecido a C en el que se escriben los contratos de Signum.

**Paso** — La unidad de coste de ejecución: 1 por instrucción, 10 por llamada a la API.

**Testbed** — La biblioteca que usan las pruebas para ejecutar un contrato en una cadena
simulada (`signum-smartc-testbed`).

**Testnet** — Una red de Signum para hacer pruebas; sus SIGNA son gratuitos y no valen
nada.

**Transacción** — Una transferencia de SIGNA, tokens o un mensaje de una cuenta a otra.

**Billetera** — Software que guarda tu frase de contraseña y firma transacciones. Studio
funciona con XT Wallet.

**Lista de seguimiento** — Un archivo `.inspect.json` que enumera contratos desplegados
para el inspector.
