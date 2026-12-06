---
paths:
  - "src/**/*.ts"
  - "src/**/*.html"
---

# Angular Component Conventions

Apply these rules whenever you create or change an Angular component, directive, or story in this repository.

## Folder structure

Where a component goes (`features/`, `shared/` or `core/components/`) and which files sit next to it is defined in `.claude/rules/project-structure.md`. Read it before creating or moving a component.

## Order inside a `.ts` file

1. Imports.
2. Types, interfaces, and constants (`const VMaxVisiblePages = 7;`, class maps for variants).
3. The `@Component` class: inputs, outputs, models, and injected dependencies first, then signals and `computed`, then methods.
4. Helper functions (`function FGetPaginationItems(...)`) **after** the class, never before it.

Constants, inputs, and outputs belong at the top. Functions do not.

## Styles live in the HTML

- Write Tailwind classes in the template (`.html`), directly on the element. Do not build class strings in TypeScript when the template can hold them, even if the class list is long or repeats.
- For a state toggle (active/idle, open/closed), use `[class]` or `[class.x]` with the class strings written in the template.
- The only exception is a component with variants (for example `variant`, `size`, `rounded` on `CButton`): a `Record<TVariant, string>` class map in TypeScript is acceptable there, bound through `host: { '[class]': ... }`.
- No component `.css` files (`style: none` is set in `angular.json`).

## No HTML in TypeScript

- Never write markup in a `.ts` file: no inline `template:`, no SVG or HTML strings, no `render` templates in stories.
- Every component uses `templateUrl` with its own `.html` file.
- When a story needs projected content (icons, labels inside `<button app-button>`), create a small preview component with its own `.html` (for example `button-preview.ts` + `button-preview.html`) and point the story's `component` at it.
