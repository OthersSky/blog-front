---
name: "source-command-spec"
description: "Adapter for the explicit /spec source command. Use only when the user explicitly asks to run /spec, source-command-spec, or the migrated spec command; ordinary requirements analysis should use using-agent-skills."
---

# source-command-spec

Use this skill only when the user explicitly asks to run `/spec`, `source-command-spec`, or the migrated source command `spec`.

## Command Template

Invoke the agent-skills:spec-driven-development skill.

Begin by understanding what the user wants to build. Ask clarifying questions about:
1. The objective and target users
2. Core features and acceptance criteria
3. Tech stack preferences and constraints
4. Known boundaries (what to always do, ask first about, and never do)

Then generate a structured spec covering all six core areas: objective, commands, project structure, code style, testing strategy, and boundaries.

Save the spec as SPEC.md in the project root and confirm with the user before proceeding.
