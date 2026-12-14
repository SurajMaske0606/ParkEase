# ParkEase — Smart Parking Management System (Frontend Demo)

**Tagline:** Find. Check. Book. Park.

ParkEase is a frontend-only interactive React + TypeScript application demonstrating a complete Smart Parking Management SaaS platform across three role-based portals (**Driver**, **Operator**, and **Super Admin**) using local state and `localStorage` persistence.

## Running Locally

```bash
npm install
npm run dev
```

To build and preview the static production bundle:

```bash
npm run lint
npm run build
npm run preview
```

## Deploying to GitHub Pages (Static Site)

This repository is pre-configured for GitHub Pages static deployment:
- `vite.config.ts` uses `base: './'` for relative asset paths under `/ParkEase/`.
- `src/App.tsx` uses `HashRouter` so refreshing or visiting deep routes never causes 404 errors on static hosting.
- `.github/workflows/deploy.yml` automatically builds and deploys `dist/` on every push to `main`.

### One-Time GitHub Pages Setup
1. Open your GitHub repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` — your site will publish at `https://surajmaske0606.github.io/ParkEase/`.

## Demo Credentials (Password: `demo123`)

| Role | Email | Portal Route |
| --- | --- | --- |
| Driver | `driver@parkease.demo` | `#/user` |
| Operator | `operator@parkease.demo` | `#/operator` |
| Super Admin | `admin@parkease.demo` | `#/admin` |

You can also use the one-click **Continue as Driver / Operator / Super Admin** buttons on `#/login` or switch portals anytime from the top-right profile menu.

## Notes
- All records, bookings, payments (`Online Payment — Demo Mode` / `Pay at Station`), notifications, and audit logs are fictional demonstration data stored in your browser's `localStorage`.
- You can reset the demo environment to its initial seed state from **Super Admin → Platform Settings → Reset Demo Data**.
