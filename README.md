# MegaXolotls

MegaXolotls is styled with a **mobile-app-first** direction: a rounded phone shell, playful palette, axolotl artwork, and pocket-game UI patterns.

## Screenshot Gallery

The original screenshots previously referenced here lived in a temporary browser artifact directory and were not committed to the repository. GitHub cannot render those temporary paths. The screen captures must be re-exported and committed under `docs/screenshots/` before they can be displayed. No substitute artwork is presented as an application screenshot.

Available project artwork:

<p align="center">
  <img src="client/public/images/axolotl-hero.svg" alt="MegaXolotls axolotl hero artwork" width="320">
</p>

When the captures are restored, keep each image in its own section rather than squeezing wide images into a Markdown table:

- `docs/screenshots/home-mobile.png`
- `docs/screenshots/demo-hub-mobile.png`
- `docs/screenshots/pets-mobile.png`

## Hosting

- **Full application:** requires the Express server, tRPC API, OAuth callback, and configured backend services.
- **GitHub Pages:** hosts a separate static showcase build. It does not run Express and does not provide authenticated or server-backed features.

Build the Pages preview locally:

```bash
pnpm install --frozen-lockfile
pnpm build:pages
```

The static site is generated in `dist/public/`.

## Expo-ready shell

A starter Expo shell is available in `expo/` so this project can be launched in Expo and deep-link to your deployed/web-hosted MegaXolotls URL:

- set `EXPO_PUBLIC_WEB_URL` to your deployed app URL (optional; defaults to `http://localhost:3000`)
- run Expo from that folder:
  - `cd expo && npm install`
  - `npm run start`
