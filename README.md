## Random Name App:displaying names randomly from the input list you provide

<p align="center">
  <img width="200" height="200" src="https://github.com/NyNaNr/randomNameApp/assets/123739414/2698df6f-8698-4a01-989c-133d5eb59403">
</p>

## The Origin of the Logo
This logo represents the distinctive shape of the Japanese 'garagara' lottery machine. The 'garagara' lottery machine is a traditional lottery machine widely used in Japan. Its appearance features a hexagonal wooden box, with small balls or cards inside. The 'R' in the center represents the initial letter of 'Random'.


## DEMO
![RandomNameApp](https://github.com/NyNaNr/randomNameApp/assets/123739414/89a98732-ec8b-4aa4-8580-d9903c5bb839)
If you have a keyboard, you can smoothly navigate by holding down the Enter key. For touchscreens, a modal will appear, so please use touch for navigation.

## Features
This is a web app that randomly displays names in a large format, similar to bingo. It can be used in various scenarios such as class or lecture roll calls, parties, and more. It is designed to be used while projected on a large monitor in classrooms or similar settings, and it is also compatible with smartphones and tablets. The app allows for displaying names in a large size, making it easy to view even from a distance. It is guaranteed to create excitement while waiting for the names to be revealed!


## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Development and release workflow

This project uses `feature/*` or `fix/*` → `test` (Vercel Preview) → `main` (Production, after explicit owner approval).

- [AI development rules (AGENTS.md)](AGENTS.md)
- [Vercel setup and release guide](docs/setup-vercel.md)

## Regression tests

The Playwright tests verify the primary browser flows with fictional names:
creating and editing a list, preserving it after reloading, excluding a name,
drawing without duplicates (including the final name), canceling a result and
drawing again, tapping to draw in an emulated Android/Chromium viewport,
and checking that group assignment shows each eligible name exactly once.

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

On Linux, add `--with-deps` when browser system libraries are missing.
The test runner starts a local Next.js server on port 3100 and uses a fresh
browser context per test. It does not access the production site or actual
student lists. To run against a local production build, run `npm run build`
followed by `CI=1 npm run test:e2e` (bash).

GitHub Actions runs lint, TypeScript checking, the production build, and the
Chromium E2E suite on PRs targeting `test` and `main`. Failure screenshots and
traces are saved for three days. These checks guard behavior, but do not
guarantee visual quality or real-device Safari compatibility. Manual preview
verification remains necessary before release.
