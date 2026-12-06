# AGENTS.md

Guidance for AI agents (Claude Code, Codex, Cursor) and humans working in this repository.
Keep this file under ~250 lines. Link to deeper docs instead of pasting them here.

<!-- Replace every <...> below. Delete any section that does not apply. -->

## What this is

<One paragraph: what the product does and who uses it.>

- **Backend**: `<path>`, <runtime + framework>. Talks to <database> through <ORM/driver>.
- **Frontend**: `<path>`, <framework>. Talks to the backend through <typed client / API layer>.
- **Database**: <name>.

## Glossary

Agents guess what words mean. Tell them.

- **you**: the agent reading this file and changing this repository.
- **we, maintainers**: the humans you are working for.
- **user**: the person using the product, not the developer.
- **<domain word>**: <what it means here, and what it does not mean>.

## What we care about (read this first)

These rules override convenience. When in doubt, they win.

1. **<Boundary rule>.** Example: frontend and backend are coupled only by a typed contract. A contract change must break the build, not production.
2. **Thin handler, deep service.** A route or action validates input, checks permissions and calls one service function. Business logic, SQL and transactions live in the service.
3. **Errors are loud.** Typed errors over strings, explicit loading/error states. A bug should fail a typecheck or a test, not show up as a mystery 500.
4. **Reads are pure.** A GET never writes, repairs or reconciles state.
5. **No N+1, no work on import.** Never query inside a loop over rows. Never start a job, connection or fetch at module import.

## Ways to hurt yourself (traps for agents)

List the mistakes an agent made at least once, and the right way instead.

1. **<Trap>.** <Why it is wrong.> Use <the right thing> instead.
2. **Touching the shared dev database.** Never run migrations, wipes or destructive scripts against `<dev db/site>`. Use `<isolated db>`.
3. **Running the whole test suite.** CI owns the full suite. Give the smallest proof: the one test file for the code you changed.

## Oversized files

Do not extend these in place. Extract the slice you touch into its own module first.

- `<path>` (<n> lines)
- `<path>` (<n> lines)

## Hit every surface

Before calling full-stack work done, walk this list:

- [ ] **Schema**: changed where it is owned, with a migration.
- [ ] **Contract**: client regenerated and committed.
- [ ] **Permissions**: checked before any read or write.
- [ ] **Database**: no query in a loop; one transaction per mutation; side effects after commit.
- [ ] **Reverse states**: every enable has a disable, every create has a delete.
- [ ] **Tests**: new logic ships with a test in the same change.

## Commands

Smallest proof first. Do not run repo-wide builds unless asked.

```
<format command>
<lint command>
<typecheck command>
<test one file command>
```

Nothing merges until format, lint, typecheck and tests pass. Then a human reads it.

## Done means done

- Finish every part of the task. If you skip something, say what and why in your final message.
- Do not report success on code you did not run.
- One problem per PR. Conventional commit titles: `fix(scope): ...`, `feat(scope): ...`.
- Do not commit scratch files, plans or checklists. The PR description is the record.
