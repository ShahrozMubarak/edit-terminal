---
name: geostudio-typescript-architecture
description: >-
  Guides strict TypeScript design, modular Remotion component architecture,
  cross-platform macOS/Windows compatibility, Git checkpoint hygiene, and
  lockfile-safe dependency management. Activate when structuring code,
  debugging, or adding dependencies.
---

# GeoStudio TypeScript, Architecture & Cross-Platform Engineering

Use this skill to keep the GeoStudio codebase modular, strict, reproducible, and portable across Intel Mac (16 GB) and Windows laptops.

## Core Engineering Standards

1. **Strict TypeScript**: Keep `"strict": true` in `tsconfig.json`. Never suppress errors with `as any` or `@ts-ignore` unless wrapping an untyped third-party boundary with runtime Zod validation.
2. **Pure Deterministic Components**:
   - Separate pure math/GIS helpers (`src/geo/`, `src/theme/`) from React presentation (`src/components/`) and timeline composition (`src/compositions/`).
   - Never rely on wall-clock `Date.now()`, `Math.random()` (use `random(seed)` from `remotion` if pseudo-randomness is needed), or network fetches inside render components.
3. **Cross-Platform Path Safety**:
   - Use `path.join` / `path.resolve` in Node scripts and `staticFile()` in Remotion for `public/` assets; never hardcode `/` or `\` separators or `/Users/...` absolute paths in source code.
4. **Dependency & Lockfile Discipline**:
   - Do not install overlapping libraries (e.g., `gsap` alongside Remotion `interpolate`, or multiple map engines) without an explicit architectural reason.
   - Keep `package-lock.json` committed and pin Remotion packages (`remotion`, `@remotion/cli`, `@remotion/transitions`, `@remotion/paths`) to identical exact versions.
5. **Git Checkpoints**: Commit logical milestones cleanly (`config`, `skills`, `docs`, `scene + tests`) and keep `out/` and `node_modules/` gitignored.

## Validation

- Run `npm run typecheck` and `npm test` after every structural or logic change.
