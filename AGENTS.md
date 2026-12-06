# AGENTS.md

## Project

Web UI for the Ticketing Platform (`../ticketing-platform`), an event ticketing platform in the style of Ticketmaster: search events, view their details, and reserve and buy tickets (seat map, 10-minute hold, Stripe checkout with card and Pix). The .NET API behind it uses cookie-based sessions, role-based access (admin, organizer, customer), and SSE for real-time seat changes.

## Stack

- Angular 22
- Tailwind CSS 4
- Vitest

## Commands

```bash
npm start                    # dev server at http://localhost:4200
npm run build                # production build
npm test -- --watch=false    # tests
npm run storybook            # Storybook at http://localhost:6006
```

## Before finishing a task

1. Run `npm run build` and `npm test -- --watch=false`; both must pass.
2. Test the change in the browser with `agent-browser` (run `agent-browser --help` for its commands), against `npm start` at http://localhost:4200:
   - Walk through the full flow that the change touches, as a real user would, from the entry point to the end result (for example, from the event page through seat selection to checkout), with each role the change affects (admin, organizer, customer).
   - Check that the flow is intuitive: the next step is obvious, labels and feedback messages are clear, loading, empty, and error states are shown, and nothing is confusing or hidden.
   - Look for edge cases: invalid and empty input, double clicks and repeated submissions, back and refresh in the middle of a flow, an expired session or hold, API errors, direct URL access without permission, and narrow (mobile) screens.
   - Check the browser console for errors and warnings.
3. For each problem found, fix it and add a test that covers it, then run the commands in step 1 again and repeat the browser check of the affected flow.
4. In the final message, list what was tested in the browser, the problems found, and how each was fixed.

## spartan/ui (`libs/ui/`)

- `libs/ui/` holds the spartan helm components (preset `maia`, see `components.json`), copied into the repo and imported as `@spartan-ng/helm/<name>`. They are vendored code: edit them freely, but they keep spartan's own naming, not the prefixes in `.claude/rules/typescript-conventions.md`.
- Only `@spartan-ng/brain` is a dependency. Never add `@spartan-ng/cli` to `package.json`: it pulls in the whole Nx toolchain. To add or regenerate a component, install it without saving, run the generator, and let it reinstall from the lockfile:

  ```bash
  npm i --no-save @spartan-ng/cli@latest
  npx ng g @spartan-ng/cli:ui <name> --interactive=false < /dev/null
  rm -rf .nx
  ```

- The theme is in `src/styles.css`: the spartan variables in `:root` (`--primary`, `--muted`, `--border`…) carry the app's palette. Gray text is `text-muted-foreground`; `bg-muted` is the light gray background.

## Skills and rules

- **`.claude/skills/git-pr-conventions/SKILL.md`**: read it before committing and before opening a pull request.
- **`.claude/skills/angular-best-practices-v20/SKILL.md`**: read it before implementing anything that involves TypeScript.
- **`.claude/rules/project-structure.md`**: read it before creating, moving, or renaming a file in `src/app/` (which folder each kind of file goes in).
- **`.claude/rules/typescript-conventions.md`**: read it before creating any file.
- **`.claude/rules/angular-component-conventions.md`**: read it before creating or changing a component, template, or story (file order, Tailwind in the HTML, no HTML in TypeScript).
