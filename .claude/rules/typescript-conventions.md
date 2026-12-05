---
paths:
  - "**/*.ts"
---

# TypeScript Conventions

Apply these rules whenever you write, rename, or review TypeScript code or files in this repository. These rules override the default Angular naming style where they differ.

## Identifier prefixes

Every declared name carries a one-letter prefix that says what kind of symbol it is.

| Symbol | Prefix | Casing | Example |
| --- | --- | --- | --- |
| Interface | `I` | PascalCase | `IUser`, `ITicket` |
| Type alias | `T` | PascalCase | `TTheme`, `TTicketStatus` |
| Class | `C` | PascalCase | `CThemeToggle`, `CTicketService` |
| Variable | `v` | camelCase | `vIsDark`, `vTickets` |
| Function | `f` | camelCase | `fFormatDate`, `fParseTicket` |
| Method | `m` | camelCase | `mToggle`, `mLoadTickets` |

Rules:

- Type-level symbols (interfaces, types, classes) use an uppercase prefix followed by a PascalCase name: `I` + `User` = `IUser`.
- Value-level symbols (variables, functions, methods) use a lowercase prefix followed by a PascalCase name, so the whole identifier stays camelCase: `v` + `IsDark` = `vIsDark`.
- Variables include `const`, `let`, class fields and properties (including Angular signals, `input()`, `output()`, and injected dependencies) and module-level constants.
- Functions include top-level `function` declarations and functions assigned to variables (`const fFormatDate = (...) => ...`).
- Methods are functions declared inside a class.
- Never stack prefixes or leave a name without one.

Example:

```ts
export type TTheme = 'light' | 'dark';

export interface IThemeState {
  theme: TTheme;
}

export function fGetSystemTheme(): TTheme {
  const vPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return vPrefersDark ? 'dark' : 'light';
}

@Component({ selector: 'app-theme-toggle', templateUrl: './theme-toggle.html' })
export class CThemeToggle {
  readonly vTheme = signal<TTheme>(fGetSystemTheme());

  mToggle(): void {
    this.vTheme.update((vCurrent) => (vCurrent === 'dark' ? 'light' : 'dark'));
  }
}
```

## File names

Name files in **kebab-case**: all lowercase, words separated by hyphens.

```text
theme-toggle.ts
theme-toggle.html
theme-toggle.css
theme-toggle.spec.ts
translation-toggle.ts
ticket-service.ts
```

Rules:

- Use only lowercase letters, digits, and hyphens before the extension.
- Do not use camelCase, PascalCase, snake_case, or spaces (`themeToggle.ts`, `ThemeToggle.ts`, and `theme_toggle.ts` are all wrong).
- Do not put the symbol prefix in the file name: class `CThemeToggle` lives in `theme-toggle.ts`, not `c-theme-toggle.ts`.
- Keep the related files of one component (template, styles, spec) on the same base name.
- Use the same kebab-case style for folder names.
