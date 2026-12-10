# UniAssist Android Frontend

This directory contains a separate React + Vite frontend for a future Android app.
It does not modify or import the UniAssist website, backend or Chrome extension.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```powershell
cd C:\Users\DELL\Downloads\UniAssist\android-app
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The development server uses port `5174`.

## Production build

```powershell
npm run build
npm run preview
```

The production files are written to `dist/`.

## Current Phase

This phase is UI-only:

- Chat-first assistant screen
- Tasks screen
- Activity screen
- Settings screen
- Bottom navigation
- Responsive mobile-first styling

API calls, authentication, Capacitor and native Android packaging are intentionally not included.
