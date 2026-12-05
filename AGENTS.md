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

## Skills and rules

- **`.claude/skills/git-pr-conventions/SKILL.md`**: read it before committing and before opening a pull request.
- **`.claude/skills/angular-best-practices-v20/SKILL.md`**: read it before implementing anything that involves TypeScript.
- **`.claude/rules/typescript-conventions.md`**: read it before creating any file.
- **`.claude/rules/angular-component-conventions.md`**: read it before creating or changing a component, template, or story (file order, Tailwind in the HTML, no HTML in TypeScript).
