# PDF2PNG

A Thai-first, responsive PDF-to-image PWA. PDF pages are rendered in the user's browser with PDF.js; document bytes and rendered images are not sent to the application server. Exports are packaged into a ZIP for multi-page downloads.

## Features
- PDF input capped at 50 MB; page count is not artificially capped (device memory and browser canvas limits still apply).
- PNG, JPG and WEBP; 72/150/200/300 DPI; lossy quality control for JPG/WEBP.
- Page previews, page thumbnails, zoom, ZIP download, editable output base name.
- PWA install prompt and update prompt.
- Separate `/admin` interface and D1-backed settings API, intended to be protected by Cloudflare Access.

## Android APK

Android CI uses JDK 21 to match the Java source level required by the current Capacitor Android toolchain.

The Android build is generated reproducibly in GitHub Actions. See [Android build instructions](android/README.md). The workflow produces a debug APK artifact after a successful Gradle build. PDF files shared from Android apps are received through Android intents and read from app-private cache; the app appears in the Open with chooser, and the user controls the default-app selection.

## Local development
```bash
npm install
npm run dev
```

## Build
```bash
npm run typecheck
npm run build
```

## Deploy to Cloudflare Pages (free subdomain: `*.pages.dev`)
1. Create a GitHub repository and push this project, or deploy the built `dist` directory using Wrangler.
2. In Cloudflare Dashboard, create a D1 database named `pdf2png-settings`; copy its database ID into `wrangler.toml`.
3. Run `npx wrangler d1 migrations apply pdf2png-settings --remote`.
4. Build with `npm run build`; deploy with `npx wrangler pages deploy dist --project-name pdf2png`.
5. In Cloudflare Zero Trust, create an Access self-hosted application covering both `/admin*` and `/api/admin*`. Add an allow policy for the administrator's email address. Do not expose these routes without Access.
6. Bind the D1 database to the Pages project as `DB` (Settings → Functions → D1 database bindings).
7. Verify `/api/admin/settings` returns 401 when signed out and works only after Cloudflare Access login.

Cloudflare Access must be configured before sharing the admin URL. The Pages Function checks for the Access JWT assertion; the Access application/policy is the authentication boundary. For hardened deployments, validate the JWT signature and audience against the Access team JWKS in the function as well.

## Privacy and cleanup notes
- PDF bytes are read with `File.arrayBuffer()` and processed locally by PDF.js. No upload endpoint exists for documents.
- Temporary preview object URLs are revoked after download/reset and on page teardown. The page reload countdown starts after download.
- Browser-managed PWA shell cache is intentionally retained so the installed app can launch offline. The app does not claim to clear browser-wide cache or files already downloaded by the user.
- Closing a browser tab cannot be reliably detected in every mobile OS lifecycle. The page revokes in-memory preview URLs on unload/unmount where possible.
- Very large page counts or high DPI may exceed device memory/canvas limits; process in batches or lower DPI on constrained devices.

## Important limitation
The public UI reads the public-safe settings endpoint for upload limit, default DPI, refresh interval, and announcement text. The Admin dashboard stores these settings in D1. The cleanup timer setting is currently informational; the browser clears generated preview object URLs immediately after the ZIP download, which is stricter than a one-minute retention window. No analytics or personal usage records are collected by this starter.

## Admin API security configuration
The admin settings API is implemented at `/api/admin/settings` and verifies the Cloudflare Access JWT signature, issuer and audience. Configure these Pages environment variables (Production and Preview as appropriate):
- `ACCESS_TEAM_DOMAIN`: your Cloudflare Access team domain, e.g. `https://example.cloudflareaccess.com`.
- `ACCESS_AUD`: the Access application's Application Audience (AUD) tag for the protected admin/API application.

Protect both `/admin*` and `/api/admin/*` with a Cloudflare Access application and an allow policy restricted to the administrator's email. Bind the D1 database as `DB`. Do not publish the admin interface until these controls and the D1 migration are configured and tested.
