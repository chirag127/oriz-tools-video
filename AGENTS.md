# AGENTS.md (oriz-tools-video)

Video tools for oriz.in at `/tools/video/<tool>/`. Vite + React site in `site/`. All work runs in the browser (ffmpeg.wasm, MediaRecorder).

- Pure logic lives in `site/src/lib/` and is unit tested. Keep UI thin.
- Tool copy (title, steps, FAQ) lives only in `site/src/registry.ts`. `pnpm gen` writes the static HTML shells from it.
- Commands (from `site/`): `pnpm install`, `pnpm test`, `pnpm typecheck`, `pnpm build`.
- Free only. No servers. ffmpeg core loads from jsDelivr.
