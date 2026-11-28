---
title: Tipos de archivo
description: Todos los tipos de archivo que puede contener un proyecto de Studio.
---

| Archivo                       | Extensión        | Qué es                                                                                         | Se abre en                   |
| ----------------------------- | ---------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| Contrato SmartC               | `.smart.c`       | El código fuente del contrato. Uno por proyecto.                                               | Editor SmartC                |
| Ensamblador                   | `.asm`           | El contrato compilado, escrito por **Compilar**. Muestra páginas, memoria, etiquetas, código máquina; se despliega desde aquí. | Editor de ensamblador        |
| Prueba                        | `.test.ts`       | Pruebas unitarias del contrato.                                                                | Editor de pruebas ([Pruebas](/es/guides/testing/)) |
| Auxiliar de pruebas           | `.ts`            | TypeScript compartido por las pruebas, como ids de cuenta o constructores de escenarios, importado por los archivos `.test.ts`. | Editor de pruebas            |
| Escenario                     | `.scenario.json` | Transacciones para el simulador.                                                               | Editor de escenarios ([Simulación](/es/guides/simulating/#write-a-scenario)) |
| Label Map                     | `.labels.json`   | Nombres y formatos de las ranuras de memoria y las claves de mapa del contrato; marca los parámetros de despliegue. | Editor de Label Map          |
| Lista de seguimiento de inspección | `.inspect.json` | Contratos desplegados para examinar en el inspector.                                        | Inspector                    |
| Markdown                      | `.md`            | Notas, un README, instrucciones.                                                               | Editor de Markdown           |

Todos son texto plano, y la [sincronización con GitHub](/es/guides/github-sync/#what-is-tracked)
los mantiene sincronizados todos. Studio ignora los demás archivos.
