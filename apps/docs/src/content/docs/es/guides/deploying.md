---
title: Despliegue
description: Despliega tu contrato en Testnet o Mainnet y míralo entrar en funcionamiento.
---

## Para qué sirve {#what-this-is-for}

Publicar tu contrato en la blockchain de Signum para que cuentas reales puedan usarlo,
primero en Testnet para probarlo gratis y después en Mainnet.

## Cómo funciona {#how-it-works}

- **Desplegar es una transacción.** Tu billetera firma una transacción que lleva el
  contrato compilado. Cuando se incluye en un bloque, el contrato existe en la cadena
  con su propio id de cuenta.
- **Un contrato desplegado no se puede modificar ni eliminar.** Para corregir un error,
  despliegas un contrato nuevo. Prueba a fondo primero y pruébalo siempre en Testnet.
- **Cuesta una comisión.** La comisión depende del tamaño del contrato. La página de
  despliegue muestra el mínimo.
- **Firma tu billetera; Studio nunca ve tus claves.** Studio prepara la transacción y la
  extensión de navegador XT Wallet te pide que la confirmes.

## Conectar una billetera {#connect-a-wallet}

Haz clic en **Conectar billetera**, abajo a la izquierda de la barra lateral, y elige
**Conectar a Testnet** o **Conectar a Mainnet**. XT Wallet debe estar configurada con
un nodo de la misma red; si no lo está, Studio indica qué red esperaba. Una vez
conectado, la barra lateral muestra tu cuenta y tu saldo.

## Desplegar {#deploy}

Abre la página de despliegue con **Desplegar** en el carril del flujo de trabajo (o
**Desplegar** en el editor `.asm`). Compila el contrato y muestra:

1. **Resumen del contrato**: el tamaño del código y la **comisión mínima** para
   desplegar.
2. **Desplegar por referencia** (ver más abajo): elige **Despliegue completo** para un
   contrato nuevo.
3. **Parámetros**, si el contrato los tiene (ver más abajo).
4. **Ajustes de despliegue**:
   - **Importe de activación (SIGNA)**: tomado de `#program activationAmount`.
   - **Comisión de la transacción (SIGNA)**: al menos el mínimo indicado.
   - **Plazo (minutos)**: cuánto tiempo puede tardar la red en incluir la transacción,
     como máximo 1440.

Haz clic en **Desplegar contrato**. Studio pasa por **Preparando la transacción**,
**Confirmación en la billetera** (confirma en XT Wallet), **Transmitiendo** y
**Desplegado**. El mensaje de éxito muestra el id de la transacción, un enlace al
explorador e **Inspeccionar**, que abre el nuevo contrato en el
[inspector](/es/guides/simulating/#inspect-a-deployed-contract).

El contrato entra en funcionamiento cuando su transacción está en un bloque,
normalmente en pocos minutos. El paso **Desplegar** del carril del flujo de trabajo
muestra cuántos despliegues de este código existen en la red y cuántos son tuyos.

## Parámetros {#parameters}

Algunos contratos reciben valores al desplegarse: un propietario, una comisión, el id
de otro contrato. Se escriben en la pila de datos del contrato cuando se despliega, de
modo que el mismo código puede desplegarse muchas veces con ajustes distintos.

Para convertir una variable en un parámetro de despliegue, marca su ranura como
parámetro en el **Label Map** del contrato (`param: true`). La página de despliegue
muestra entonces un campo para cada uno, en el formato que le da el Label Map (un
número, una dirección, un texto corto de hasta 8 bytes, etc.), con una vista previa de
la pila de datos resultante.

:::caution
El código de nivel superior de un contrato se ejecuta en su primera activación y puede
sobrescribir un parámetro. Studio te avisa cuando ocurre ("La línea … lo sobrescribe en
la primera activación") y te pide que lo confirmes.
:::

## Desplegar por referencia {#deploy-by-reference}

Cuando el código de un contrato ya está en la cadena, se pueden desplegar más
instancias del mismo código **por referencia**: solo se envían los datos, así que es
mucho más barato. Studio busca despliegues existentes de este mismo código (conecta XT
Wallet para que pueda consultar al nodo) y los enumera como candidatos. Elige **Por
referencia** y selecciona el original. El importe de activación y las páginas de
memoria vienen del original.

## Contratos grandes {#large-contracts}

- Hasta **8 KiB**, un contrato se despliega a través de XT Wallet, como se ha descrito
  arriba.
- Entre **8 y 10 KiB**, XT Wallet no puede firmarlo. Studio ofrece entonces un
  **Despliegue de contrato grande** que firma con la frase de contraseña de tu cuenta.
- Por encima de **10 KiB** (10240 bytes), un contrato no se puede desplegar en
  absoluto. Hazlo más pequeño.

### Adónde va tu frase de contraseña {#where-your-passphrase-goes}

Studio funciona por completo en tu navegador. Para un contrato grande, envía tu frase
de contraseña **desde tu navegador directamente al nodo de Signum al que está conectada
tu billetera**, que firma y transmite la transacción. La frase de contraseña:

- **nunca llega al host de Studio.** El host solo sirve los archivos de Studio; nunca
  ve, recibe ni registra tu frase de contraseña ni nada más de lo que escribas;
- no se almacena en ningún sitio y después se borra de la memoria de la página;
- sí llega a ese nodo, porque el nodo es quien firma. Usa un nodo en el que confíes.

**Lo más seguro es tu propio nodo.** Ejecuta un nodo de Signum en tu propio ordenador,
apunta XT Wallet a él (como se describe para el
[Sandbox](/es/guides/sandbox/#connect-xt-wallet-to-the-sandbox), sin marcar "red de
pruebas" para Mainnet) y despliega a través de él: así la frase de contraseña nunca
sale de tu máquina.

:::danger
Introducir una frase de contraseña en cualquier página web es un riesgo. Procura
mantener los contratos por debajo de 8 KiB, despliega los contratos grandes a través de
tu propio nodo y usa una cuenta dedicada que solo tenga lo que necesita el despliegue.
:::

## Mainnet {#mainnet}

Mainnet usa SIGNA reales. Antes de desplegar ahí:

- todas las pruebas pasan y el linter no muestra advertencias;
- has ejecutado el contrato con sus escenarios en el simulador;
- lo has desplegado en **Testnet** y lo has usado ahí como lo usarán los usuarios
  reales;
- el importe de activación cubre el peor caso
  ([Escribir código](/es/guides/writing-code/#size-the-activation-amount)).
