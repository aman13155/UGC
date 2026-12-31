# NETTrack – UGC NET 2027

A mobile-first installable PWA with a 165-day plan (Jan 1–Jun 14), 181 study blocks, 1,448 resource links, 25 mock tests, 67 original practice questions, timer, progress tracking, spaced reviews, catch-up scheduling, and calendar reminders.

## Deploy with Vercel (Hobby)

Import this repository. The static assets are in public/; Vercel Functions are in api/. Create and connect a **private** Vercel Blob store. Set NETTRACK_ACCESS_HASH to the SHA-256 digest of a strong randomly generated access code, and NETTRACK_SESSION_SECRET to a separate high-entropy secret, in Vercel Project Settings. The connected Blob store supplies BLOB_STORE_ID and the Vercel runtime provides an automatically rotated OIDC token. No long-lived read-write token is needed on Vercel. Redeploy after setting variables. Use the same access code on your own devices. There is intentionally one private owner account, no public registration.

Do not commit real environment variables, login codes, personal progress, or exported backups. The public plan JSON contains only the generic initial plan, not actual progress. Cloud progress is private in Blob, with authenticated server-side read/write. Local data can be exported from the progress screen and imported into the new domain.

For offline use, open the app online once; then install it using the browser's Add to Home Screen or Install app option. External videos require internet. In-app and calendar reminder options are in Settings. Cloud syncing and hosting are subject to Hobby allowances.

## Local development

Run npm install and npx vercel dev with the required environment variables. For a static-only preview, serve public/ using an HTTP server. Cloud sync is disabled without the backend.
