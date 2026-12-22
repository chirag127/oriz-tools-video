---
okf_version: "0.3"
title: "oriz-tools-video knowledge"
description: "Repository scope, commands, and navigation for oriz-tools-video within the ORIZ site family."
license: AGPL-3.0-or-later
---

# oriz-tools-video knowledge

ORIZ video tools: compress, trim, convert, GIF, extract audio and screen recorder. Runs in the browser.

## Scope and ownership

- Checkout: `subs/oriz-tools/subs/oriz-tools-video` inside `oriz-site`.
- This repository owns its local source, commands, architecture, decisions, and review lessons. Family policy and routing belong to the [ORIZ umbrella](../../../../../okf/index.md).
- This checkout has no checked-out child repositories declared in its root `.gitmodules`.
- Parent bundle: [oriz-tools](../../../okf/index.md).

## Commands

Commands below are taken from the checked-out package manifests. Run them in the listed directory; deploy and publishing commands are not implied by a build.

### `site`

Source: [site/package.json](../site/package.json).

`pnpm install` installs this package.

| Command | Script |
| --- | --- |
| `pnpm run gen` | `node scripts/gen-html.ts` |
| `pnpm run dev` | `pnpm gen && vite` |
| `pnpm run build` | `pnpm gen && vite build` |
| `pnpm run preview` | `vite preview` |
| `pnpm run typecheck` | `tsc -p tsconfig.json` |
| `pnpm run test` | `vitest run` |

## Local sources

- [README.md](../README.md)
- [AGENTS.md](../AGENTS.md)

Package scripts and `.gitmodules` describe this checkout. Older README names and URLs may describe a retired deployment; use the umbrella route table before deploying.
