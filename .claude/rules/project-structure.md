---
paths:
  - "src/**/*"
---

# Project Structure

Read this before creating, moving, or renaming any file in `src/app/`. It says which folder each kind of file belongs to.

The app is still early, so some folders are empty (`shared/*`) or hold little. They exist on purpose: as the app grows, put new files in the folder this rule names, even if it is empty today. Do not create new top-level folders in `src/app/` or invent a parallel structure.

Keep nesting shallow: the goal is to find any file in a few clicks.

## Overview

```text
src/app/
├── app.ts / app.html        ← root component: navbar, <router-outlet />, footer
├── app.config.ts            ← providers: router, HttpClient + interceptors, app initializers
├── app.routes.ts            ← top-level paths: loadChildren of each *.routes.ts, guarded by role
├── core/                    ← app-wide singletons and building blocks, used everywhere
│   ├── components/          ← base UI and layout (button, input, select, card, navbar, footer, sidebar…)
│   ├── enviroments/         ← API base URL and every endpoint
│   ├── erros/               ← API error code → user message
│   ├── guards/              ← route guards (auth, guest, role, unsaved changes)
│   ├── interceptors/        ← HTTP interceptors
│   ├── interfaces/<domain>/ ← API contracts: requests, responses, enums of the backend
│   ├── schemas/             ← Zod validation helpers and app-wide schemas (common primitives, uploads, footer)
│   ├── services/            ← two per domain: <domain>-http-service (HTTP only) + <domain>-facade (logic)
│   └── utils/               ← pure helper functions not tied to one domain
├── shared/                  ← reused by two or more features, but not app-wide
│   ├── components/
│   ├── contracts/
│   ├── schemas/             ← Zod schemas shared by two or more pages (e.g. auth forms)
│   └── services/
├── views/                   ← one folder per routed page + one *.routes.ts per flow
│   ├── consumer.routes.ts
│   ├── organizer.routes.ts
│   ├── admin.routes.ts
│   ├── auth.routes.ts
│   └── <page>/              ← only <page>.ts, <page>.html, <page>.spec.ts
└── features/
    └── <page>/              ← everything a page needs besides the page itself
        ├── components/
        ├── models/
        ├── schemas/         ← Zod schemas used only by this page
        └── mocks/
```

The folder names `enviroments` and `erros` are spelled this way in the code. Keep the existing spelling; do not create `environments/` or `errors/` next to them.

## Where each thing goes

### A new page (route)

Say you add the route `/teste`:

1. Create `views/teste/` with `teste.ts`, `teste.html`, and `teste.spec.ts`. Nothing else goes in a view folder.
2. Add the route to the `*.routes.ts` of its flow in `views/` (`consumer`, `organizer`, `admin`, or `auth`), with `loadComponent` and a `title`. Create a new `<flow>.routes.ts` only for a new flow with its own path prefix or guard, and wire it in `app.routes.ts` with `loadChildren`.
3. Put everything only this page uses in `features/teste/`: its inner components, models, and mocks. Create the subfolders only when there is something to put in them.

The `features/` folder has the same name as the `views/` folder (`views/event-form` ↔ `features/event-form`).

### Components

Pick the folder by who uses the component:

| Used by | Folder | Examples |
| --- | --- | --- |
| Only one page | `features/<page>/components/<name>/` | `search-bar`, `venue-card`, `section-editor` |
| Two or more pages, and it knows about a domain (events, venues, tickets…) | `shared/components/<name>/` | a seat map used by the event page and the checkout |
| The whole app, with no domain knowledge: base UI and layout | `core/components/<name>/` | `button`, `input`, `select`, `card`, `badge`, `pagination`, `navbar`, `footer`, a sidebar |

- Start a component in `features/<page>/components/`. Move it to `shared/components/` when a second page needs it, and update every import.
- A `core/components` component takes everything through inputs: it never injects a facade or reads a route.
- Each component has its own folder with `<name>.ts`, `<name>.html`, and `<name>.spec.ts`. Components in `core/components/` and `shared/components/` also have `<name>.stories.ts`, plus `<name>-preview.ts`/`.html` when a story needs a wrapper to show content projection or variants.

### Types

| What it describes | Folder |
| --- | --- |
| A request, response, query, or enum of the API, mirroring the backend | `core/interfaces/<domain>/<name>.ts` (`event/`, `venue/`, `user/`, `common/`…) |
| A type only one page uses: a form draft, how a status is shown, a filter option | `features/<page>/models/<name>.ts` |
| A type two or more features share that is not an API contract | `shared/contracts/<name>.ts` |
| The inputs/variants of a component (`TButtonVariant`) | the component's own `.ts` file |

- One file per contract in `core/interfaces/`, named after it (`create-event-request.ts` → `ICreateEventRequest`). Types used by every domain (paging, errors) go in `core/interfaces/common/`.
- A `features/<page>/models/` file can also hold the pure functions that convert between its model and the API contract (`event-draft.ts`), with a `.spec.ts` next to it.

### Services and data

- **API access** goes in `core/services/`, and every domain always gets **two services**, never one. This follows SOLID's single responsibility principle: each file does one job, so it is easier to maintain and to change one side without touching the other.

  | File | Class | Its only job |
  | --- | --- | --- |
  | `<domain>-http-service.ts` | `C<Domain>HttpService` | Talk to the API: one method per endpoint that builds the URL from `VEnvironment.ApiEndpoint` (`FResolveUrl`, `FToHttpParams`), calls `HttpClient`, and returns the `Observable`. No logic, no state, no data transformation. |
  | `<domain>-facade.ts` | `C<Domain>Facade` | Implement what the app does with that domain: the methods views and components call. It injects the HTTP service and holds the logic around it: combining or chaining calls, transforming data, keeping state (signals, like the session in `CAuthFacade`). It never uses `HttpClient` directly. |

  - When you add a domain, create both files together, even if the facade starts out only passing calls through. Logic added later then has a place to go that is not the HTTP service.
  - When you add an endpoint, add the call to the HTTP service and the method that uses it to the facade.
  - Views and components inject the facade, never the HTTP service or `HttpClient`.
  - Test the facade in `<domain>-facade.spec.ts`, with the HTTP service mocked.
- **A new endpoint** goes in `core/enviroments/environment.ts` and `environment.prod.ts`, under its `<Domain>Endpoint`, with `{name}` placeholders resolved by `FResolveUrl`. Base URLs live in `external-enviroment.ts`.
- **A service that is not an API call** (UI state, a timer, a store shared by a few pages) goes in `shared/services/` when two or more features use it, or in `core/services/` when the whole app depends on it (like the session in `CAuthFacade`). A service used by one page only stays in the page's `features/<page>/` folder or in the view itself.
- **Mock data** for a page goes in `features/<page>/mocks/`. Never put mocks in `core/`.

### Cross-cutting code in `core/`

- **Guard** → `core/guards/<name>-guard.ts`, a functional guard (`FAuthGuard`, `FRoleGuard(...)`), with a `.spec.ts`. Use it in the `*.routes.ts` files.
- **Interceptor** → `core/interceptors/<name>-interceptor.ts`, a functional interceptor with a `.spec.ts`, registered in `app.config.ts` in the right order.
- **API error message** → add the code to `TApiErrorCode` in `core/interfaces/common/api-error.ts` and its message to `core/erros/error-messages.ts`. Resolve messages through `error-message-resolver.ts`; do not write error text in views.
- **Helper function** used by more than one domain → `core/utils/<topic>-utils.ts`, with a `.spec.ts`. A helper used by one component stays after that component's class.
- **Validation schema (Zod)** → always inside a `schemas/` folder chosen by scope: `core/schemas/` for validation helpers and app-wide schemas, `shared/schemas/` for schemas used by two or more pages, and `features/<page>/schemas/` for single-page forms. Keep schema files framework-agnostic (no Angular imports in schema definitions) with a `.spec.ts` next to them.

## Before you create a file

1. Is it used by one page, by a few, or by the whole app? That decides `features/`, `shared/`, or `core/`.
2. Does a folder for it already exist (even empty)? Use it.
3. Does a similar file already exist (a facade for the domain, an interface for the contract, a base component)? Extend it instead of creating a second one.
