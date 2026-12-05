---
name: git-pr-conventions
description: Apply this repository's conventions when naming branches, writing commits, and drafting pull-request titles and English descriptions.
---

# Git, Commit, and Pull Request Conventions

Use this skill when creating or reviewing a branch name, commit message, pull-request title, or pull-request description for this repository (ticketing-platform-ui, an Angular app).

This skill defines naming and writing conventions. It does not by itself authorize creating commits, pushing branches, or opening pull requests. Perform those mutations only when the user explicitly asks for them.

## Branch names

Use this shape:

```text
<type>/<short-kebab-case-name>
```

Choose the prefix from the primary purpose of the work:

| Work | Branch prefix | Example |
| --- | --- | --- |
| New product capability | `feat/` | `feat/ticket-checkout` |
| Bug correction | `fix/` | `fix/event-list-pagination` |
| Maintenance, dependencies, or tooling | `chore/` | `chore/update-dependencies` |
| Internal restructuring | `refactor/` | `refactor/ticket-service` |
| Performance improvement | `perf/` | `perf/event-list-rendering` |
| Documentation | `docs/` | `docs/readme-setup` |
| Tests only | `test/` | `test/ticket-service` |
| CI workflow changes | `ci/` | `ci/build-workflow` |

Use `task/<kebab-case-name>` only for supporting work that has no more precise type.

Keep the name lowercase, concise, and separated with hyphens. Describe the outcome or area, not a sentence. Use one branch for one coherent change. If the user asks to create the branch, use `git switch -c <branch-name>` after confirming the intended base; otherwise provide the proposed name without changing Git state.

## Commit messages

Use this shape:

```text
<type>(<optional-scope>): <imperative subject>
```

Rules:

- Write the entire commit message in lowercase, including the type, scope, and acronyms (for example, `e2e` and `ui`), with no period at the end.
- Write the subject in English and limit the entire commit message to six words maximum, counting the type/scope prefix as one word.
- Start with a concrete imperative verb such as `add`, `fix`, `update`, `extract`, `optimize`, `remove`, or `restore`.
- Keep one logical change per commit. Use a scope only when it makes the affected area clearer.
- Do not use vague subjects such as `changes`, `adjustments`, or `updates` without saying what changed.

Use these types:

| Type | Use for |
| --- | --- |
| `feat` | A new user-visible capability or behavior |
| `fix` | A correction to incorrect behavior |
| `chore` | Dependencies, maintenance, generated files, or tooling |
| `refactor` | Internal restructuring without changing behavior |
| `perf` | A performance improvement |
| `docs` | Documentation-only changes |
| `style` | UI styling or formatting without behavior changes |
| `test` | Tests or test infrastructure without product changes |
| `ci` | Continuous-integration workflow changes |
| `revert` | Reverting an earlier change |

Examples:

```text
feat: add ticket checkout page
fix: correct event list pagination
chore: update angular dependencies
refactor: extract ticket service
perf: optimize event list rendering
docs: document local setup
style: adjust event card ui
feat(events): add date filter
revert: restore event card layout
```

## Pull-request titles

Use this shape for new PRs:

```text
<Kind> - <imperative summary>
```

The kind is written in English and title-cased, while the summary uses concise sentence case. Map the branch or primary commit type as follows:

| Commit/branch type | PR kind |
| --- | --- |
| `feat` | `Feature` |
| `fix` | `Fix` |
| `chore` | `Chore` |
| `refactor` | `Refactor` |
| `perf` | `Performance` |
| `docs` | `Docs` |
| `style` | `Style` |
| `test` | `Test` |
| `ci` | `CI` |
| `revert` | `Revert` |

Keep the summary imperative, specific, and free of a trailing period. Prefer one primary outcome per PR. Examples:

```text
Feature - Add ticket checkout page
Fix - Correct event list pagination
Chore - Update Angular dependencies
Refactor - Extract ticket service
Performance - Optimize event list rendering
```

## Pull-request descriptions

Write the description in English. Keep the content factual and use bullets for both the change summary and validation. Start from this template:

```markdown
## What was done

- <Completed change>
- <Completed change>

## Validation

- `<command>` — <passed, failed, or not run with a reason>
- `<command>` — <passed, failed, or not run with a reason>
```

For any source change, run this validation sequence from the repository root:

```text
npm run build
npm test -- --watch=false
```

List each command that was actually run and include its result. Never mark a validation command as passed based only on expectation or a previous run. If a check was not run, say so explicitly instead of presenting the PR as fully validated.

## Working sequence

When preparing a change:

1. Inspect `git status --short --branch` and the diff before choosing a name or writing a summary.
2. Select the branch prefix from the primary purpose and use a concise kebab-case name.
3. Keep each commit atomic and format its subject using Conventional Commits.
4. Run the repository-required validation and record real results in the PR body.
5. Draft the PR title with the `Kind - Summary` format and the body with `What was done` and `Validation` sections.
6. Push or open the PR only when explicitly requested; do not claim that an external action happened if it was only drafted.
