<p align="center">
  <img src="public/images/logo.svg" alt="Ticketer" width="260" />
</p>

# Ticketer

Web interface for the [Ticketing Platform](https://github.com/nathanmota-dev/ticketing-platform), an event ticketing app in the style of Ticketmaster: discover live events, join virtual waiting queues, pick seats in real time, and buy tickets with card or Pix.

## What it does

- **Event discovery**: browse and filter live events by keyword, city, date, and category, and inspect venue and schedule details.
- **Virtual waiting queue**: hold a place in line during high-demand sales openings before entering seat selection.
- **Real-time seat selection**: pick seats by section with live availability updates over Server-Sent Events (SSE) and a 10-minute reservation hold.
- **Checkout and bookings**: pay through Stripe (card and Pix), track hold countdowns, inspect booking details, and manage reservations in **My Bookings**.
- **Organizer portal**: create and manage venues and sections, configure ticket inventory, upload event flyers, publish or cancel events, and monitor sales.
- **Admin console**: manage platform users and role-based access (`admin`, `organizer`, `customer`) from a dedicated overview.

## Tech stack

- **Framework**: Angular 22 and TypeScript
- **Styling & UI**: Tailwind CSS 4, spartan/ui (`@spartan-ng/brain` with vendored helm components), and Lucide icons (`@ng-icons/lucide`)
- **Validation**: Zod
- **Payments**: Stripe.js (card and Pix)
- **Real-time**: Server-Sent Events (SSE) for live seat updates
- **Testing & Docs**: Vitest and Storybook
- **Backend**: [.NET backend API](https://github.com/nathanmota-dev/ticketing-platform) with cookie-based sessions

## Installation

Prerequisites: **Node.js 22+**, **npm**, and the [Ticketing Platform API](https://github.com/nathanmota-dev/ticketing-platform) running locally (defaults to `http://localhost:5158/api`, configurable in `src/app/core/enviroments/external-enviroment.ts`).

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/nathanmota-dev/ticketing-platform-ui.git
   cd ticketing-platform-ui
   npm install
   ```

2. Start the development server:

   ```bash
   npm start
   ```

   Open `http://localhost:4200` in your browser.

Other useful commands:

```bash
npm run build                # production build
npm test -- --watch=false    # run unit tests with Vitest
npm run storybook            # start Storybook at http://localhost:6006
```

## License

[MIT](LICENSE)
