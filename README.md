# Semesterspace

A student command center for course attendance, assignments, and semester planning.

## Run locally

```bash
npm install
npm run dev
```

The Dashboard, Courses & Attendance, and Assignments pages work with browser-local storage. Course and assignment data stays in the current browser.

To enable AI Advisor, copy `.env.example` to `.env.local` and add an OpenRouter API key. The key is used only by the server-side `/api/chat` route.

## Production build

```bash
npm run build
npm run start
```
