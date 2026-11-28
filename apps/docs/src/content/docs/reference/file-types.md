---
title: File types
description: Every file type a Studio project can hold.
---

| File                | Extension        | What it is                                                                                     | Opens in                     |
| ------------------- | ---------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| SmartC contract     | `.smart.c`       | The contract's source code. One per project.                                                   | SmartC editor                |
| Assembly            | `.asm`           | The compiled contract, written by **Compile**. Shows pages, memory, labels, machine code; deploy from here. | Assembly editor              |
| Test                | `.test.ts`       | Unit tests for the contract.                                                                   | Test editor ([Testing](/guides/testing/)) |
| Test helper         | `.ts`            | TypeScript shared by tests, such as account ids or scenario builders, imported by `.test.ts` files. | Test editor                  |
| Scenario            | `.scenario.json` | Transactions for the simulator.                                                                | Scenario editor ([Simulating](/guides/simulating/#write-a-scenario)) |
| Label Map           | `.labels.json`   | Names and formats for the contract's memory slots and map keys; marks deploy parameters.      | Label Map editor             |
| Inspection watchlist | `.inspect.json` | Deployed contracts to look at in the inspector.                                                | Inspector                    |
| Markdown            | `.md`            | Notes, a README, instructions.                                                                 | Markdown editor              |

All of these are plain text, and [GitHub sync](/guides/github-sync/#what-is-tracked)
keeps all of them in sync. Other files are ignored by the Studio.
