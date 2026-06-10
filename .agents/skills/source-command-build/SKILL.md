---
name: "source-command-build"
description: "Adapter for the explicit /build source command. Use only when the user explicitly asks to run /build, source-command-build, or the migrated build command; ordinary implementation intent should use using-agent-skills."
---

# source-command-build

Use this skill only when the user explicitly asks to run `/build`, `source-command-build`, or the migrated source command `build`.

## Command Template

Invoke the agent-skills:incremental-implementation skill alongside agent-skills:test-driven-development.

Pick the next pending task from the plan. For each task:

1. Read the task's acceptance criteria
2. Load relevant context (existing code, patterns, types)
3. Write a failing test for the expected behavior (RED)
4. Implement the minimum code to pass the test (GREEN)
5. Run the full test suite to check for regressions
6. Run the build to verify compilation
7. Commit with a descriptive message
8. Mark the task complete and move to the next one

If any step fails, follow the agent-skills:debugging-and-error-recovery skill.
