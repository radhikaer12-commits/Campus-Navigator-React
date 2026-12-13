# React + Vite

## Events API configuration

Set `VITE_API_URL` in Vercel to the base URL of the Railway JSON Server, without a trailing slash. `.env.example` shows the current Railway URL used as the local fallback. `VITE_API_BASE_URL` remains supported for existing deployments.

The Events routes are `/events/exploreevents`, `/events/my-registrations`, and `/events/calendar`. Opening `/events` redirects to Explore Events. Registration uses `/events/registeringuser`. Vercel's `vercel.json` rewrite sends refreshed nested routes to the React app.

## Expired event cleanup on Railway

The `cleanup:expired` script deletes only event records whose `date` is before today's date in Asia/Kolkata. It leaves registrations and all other data alone. To schedule it, create a **separate Railway cron service** from this repository, set its config file to `railway.cleanup.json`, and provide `API_BASE_URL` with the JSON Server base URL. The config runs it daily at 01:00 India time. Do not apply this cron config to the JSON Server API service.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
