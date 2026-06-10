---
name: "using-agent-skills"
description: "Discover and apply repository skills from skills/<skill-name>/SKILL.md. Use when starting work in this repository, when deciding which engineering workflow applies, or when the user asks to use agent-skills, a skill, /spec, /plan, /build, /test, /review, /code-simplify, or /ship in Codex."
---

# using-agent-skills

Use this Codex-facing entrypoint to route work to the canonical skills stored under:

```text
E:\github\agent-skills\skills\<skill-name>\SKILL.md
```

## Required Process

1. Read `skills/using-agent-skills/SKILL.md` first.
2. Determine which repository skill applies to the user's request.
3. Read the selected skill's canonical file at `skills/<skill-name>/SKILL.md`.
4. Follow that selected skill's workflow and verification requirements.
5. If multiple skills apply, load them in lifecycle order and state the order before acting.

Do not treat this wrapper as a replacement for the canonical skill. It only tells Codex where to find and how to apply the real workflows.

## Command Mapping

- `/spec` or "spec" -> `skills/spec-driven-development/SKILL.md`
- `/plan` or "plan" -> `skills/planning-and-task-breakdown/SKILL.md`
- `/build` or "build" -> `skills/incremental-implementation/SKILL.md` and `skills/test-driven-development/SKILL.md`
- `/test` or "test" -> `skills/test-driven-development/SKILL.md`
- `/review` or "review" -> `skills/code-review-and-quality/SKILL.md`
- `/code-simplify` or "code-simplify" -> `skills/code-simplification/SKILL.md`
- `/ship` or "ship" -> `skills/shipping-and-launch/SKILL.md`

## Fallback

If the exact skill name is ambiguous, read `skills/using-agent-skills/SKILL.md` and use its discovery table. If a referenced skill file does not exist, stop and report the missing path.
