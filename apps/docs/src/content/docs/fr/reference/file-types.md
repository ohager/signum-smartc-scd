---
title: Types de fichiers
description: Tous les types de fichiers qu'un projet du Studio peut contenir.
---

| Fichier             | Extension        | Ce que c'est                                                                                   | S'ouvre dans                 |
| ------------------- | ---------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| Contrat SmartC      | `.smart.c`       | Le code source du contrat. Un par projet.                                                      | Éditeur SmartC               |
| Assembleur          | `.asm`           | Le contrat compilé, écrit par **Compiler**. Affiche les pages, la mémoire, les étiquettes, le code machine ; déployez à partir d'ici. | Éditeur d'assembleur |
| Test                | `.test.ts`       | Les tests unitaires du contrat.                                                                | Éditeur de tests ([Tester](/fr/guides/testing/)) |
| Utilitaire de test  | `.ts`            | Du TypeScript partagé par les tests, comme des identifiants de compte ou des générateurs de scénarios, importé par les fichiers `.test.ts`. | Éditeur de tests |
| Scénario            | `.scenario.json` | Les transactions pour le simulateur.                                                           | Éditeur de scénarios ([Simulation](/fr/guides/simulating/#write-a-scenario)) |
| Label Map           | `.labels.json`   | Noms et formats des emplacements mémoire et des clés de map du contrat ; marque les paramètres de déploiement. | Éditeur de Label Map |
| Liste de suivi d'inspection | `.inspect.json` | Les contrats déployés à observer dans l'inspecteur.                                    | Inspecteur                   |
| Markdown            | `.md`            | Notes, un README, des instructions.                                                            | Éditeur Markdown             |

Tous sont du texte brut, et la [synchronisation GitHub](/fr/guides/github-sync/#what-is-tracked)
les garde tous synchronisés. Les autres fichiers sont ignorés par le Studio.
