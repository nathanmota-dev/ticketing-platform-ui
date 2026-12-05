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
| Variable | `V` | PascalCase | `VIsDark`, `VTickets` |
| Function | `F` | PascalCase | `FFormatDate`, `FParseTicket` |
| Method | `M` | PascalCase | `MToggle`, `MLoadTickets` |

Rules:

- Every symbol uses an uppercase prefix followed by a PascalCase name, so the whole identifier is PascalCase: `I` + `User` = `IUser`, `V` + `IsDark` = `VIsDark`, `M` + `Toggle` = `MToggle`.
- Never use camelCase for an identifier.
- Variables include `const`, `let`, class fields and properties (including Angular signals, `input()`, `output()`, and injected dependencies) and module-level constants.
- Functions include top-level `function` declarations and functions assigned to variables (`const FFormatDate = (...) => ...`).
- Methods are functions declared inside a class.
- Never stack prefixes or leave a name without one.

Example:

```ts
export type TTheme = 'light' | 'dark';

export interface IThemeState {
  theme: TTheme;
}

export function FGetSystemTheme(): TTheme {
  const VPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return VPrefersDark ? 'dark' : 'light';
}

@Component({ selector: 'app-theme-toggle', templateUrl: './theme-toggle.html' })
export class CThemeToggle {
  readonly VTheme = signal<TTheme>(FGetSystemTheme());

  MToggle(): void {
    this.VTheme.update((VCurrent) => (VCurrent === 'dark' ? 'light' : 'dark'));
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
