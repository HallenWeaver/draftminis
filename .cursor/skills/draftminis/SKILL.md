---
name: draftminis
description: >-
  Project context for DraftMinis — a Next.js diecast collection catalog (SQLite,
  Fly.io, pt/en i18n, structured colors, Google admin auth). Use when starting
  work on this repo, when the user mentions DraftMinis, CarCollection, diecast
  catalog, or needs architecture/history/conventions for this codebase.
---

# DraftMinis project context

## Start here

1. Read [AGENTS.md](../../../AGENTS.md) — concise project overview, routes, domain rules, recent history.
2. For file maps, color model detail, and shipped changes list → [reference.md](reference.md).
3. For backlog → [openspec/ROADMAP.md](../../../openspec/ROADMAP.md).
4. For requirements on a feature area → `openspec/specs/<name>/spec.md`.

## How to invoke

In a new chat, the user can say:

- `@draftminis` or “read AGENTS.md”
- “Continue work on DraftMinis” / “context for this project”

The always-on rule `.cursor/rules/draftminis-project.mdc` also points agents here.

## Before implementing

- Check `openspec list` for active changes; prefer `/opsx:apply <name>` when a change exists.
- Public UI changes → update `messages/pt.json` and `messages/en.json`.
- Schema changes → `src/lib/db/migrate.ts` (idempotent) + `schema.ts` + seed if lookup data.
- Deploy is automatic on push to `main`; verify `npm ci` locally if adding deps.
- Public UI that looks generic or AI-generated → [unslop](../unslop/SKILL.md). Use real collection photos. Do not generate miniatures.

## Non-negotiables

- Admin + API stay English; public pages are localized.
- Color filters use primary `color_key` only.
- Photo upload order: sequential, not parallel.
- Don't commit unless the user asks.
