---
paths:
  - "src/**/*.ts"
  - "src/**/*.html"
---

# Angular Component Conventions

Apply these rules whenever you create or change an Angular component, directive, or story in this repository.

## Folder structure

`core/`, `views/` and `features/` sit side by side in `src/app/`. Keep nesting shallow: the goal is to find any file in a few clicks.

```text
src/app/
├── app.routes.ts            ← loadChildren for each flow's routes file
├── app.html                 ← navbar, <router-outlet />, footer
├── core/components/         ← global, reusable UI (button, input, navbar, footer…)
├── views/
│   ├── consumer.routes.ts   ← routes of one flow, next to its views
│   └── events/              ← one folder per page: only events.ts, events.html, events.spec.ts
└── features/
    └── events/              ← everything a page needs besides the page itself
        ├── components/      ← components used only by this feature
        ├── models/
        └── mocks/
```

- A view folder holds only the page component (`.ts`, `.html`, `.spec.ts`). Nothing else goes inside it.
- A component used by a single feature goes in `features/<feature>/components/`. A component used across features goes in `core/components/`.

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
