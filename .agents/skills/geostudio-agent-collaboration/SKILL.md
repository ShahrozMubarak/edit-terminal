---
name: geostudio-agent-collaboration
description: >-
  Maintains shared project context, cross-agent instructions (Antigravity,
  OpenAI Codex, and compatible agents), and single-source-of-truth docs across
  AGENTS.md, CONTEXT.md, and PROJECT_STATUS.md. Activate when onboarding agents
  or updating project memory.
---

# GeoStudio Cross-Agent Collaboration & Context Management

Use this skill so Antigravity, OpenAI Codex, and any compatible coding agent work seamlessly in the same repository without duplicating rules or skills.

## Single Authoritative Layout

- **Workspace Skills**: `.agents/skills/` (cross-agent Agent Skills standard recognized by Antigravity, OpenAI Codex, Claude Code, Cursor, and Copilot).
- **Agent Entry Point**: `AGENTS.md` at repository root (task-to-skill routing, palette tokens, data-integrity rules, verification commands).
- **Compact Memory**: `CONTEXT.md` (<80 lines — current architecture summary and latest milestone entries).
- **Live Status**: `PROJECT_STATUS.md` and `docs/SKILLS_REGISTRY.md`.

## Operating Protocol for Any Agent

1. At task start, read `AGENTS.md` and `CONTEXT.md` first, then load only the 1–3 `SKILL.md` files relevant to the current task (progressive disclosure).
2. Never duplicate `.agents/skills/` into agent-specific hidden folders unless a specific tool lacks `.agents/skills/` support.
3. After completing meaningful work, append a concise 3–5 line entry to `CONTEXT.md` (keeping total lines <80), update `PROJECT_STATUS.md` if milestones changed, and create a clean Git commit.
