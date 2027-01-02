# Gyanith 2027 performance notes

## Operations build

Built from main at 4bdd5b1. The production compressor covers 29 public scripts including login, admin, scanning, the sponsor stream and lighting. Total input was 1,621,981 bytes, minified size 1,540,785 bytes and Brotli size 379,063 bytes. This measures selected JavaScript files on disk. Visitors download only the files used by their routes. Run node tests/delivery.mjs after a build to check each Brotli stream, both packed models and all four generated texture sizes.

The 3D library loads for the city, campus map and visible installations. The event directory test checks that direct entry avoids fetching Three.js. The city loop pauses out of view. Team cards defer offscreen portraits. The photo wheel can fetch 320px copies instead of full card images. The full-resolution master stays private. Existing lossy source art and audio are unchanged.

The team, schedule and event directory pages share the catalogue on navigation for up to five seconds. They refresh on tab return, retry or a catalogue update from another tab in the same browser. They do not poll while open. Changes made on another device may only appear after returning to the page or reloading it. Registration and checkout still check the server.

The navigation and Pro Shows update uses stage33 for the changed home scripts, tour, concert stage and service worker cache. Login, admin and programme remain on ops31. Keep the script query, preload, cache headers and service worker versions in sync when releasing edits. The server still negotiates precompressed files from the fast28 directory. Check the actual hosting CDN after deployment.

On the Windows test machine, run tests/responsive.mjs and tests/operations-browser.mjs with Node 24 and TEST_ORIGIN set to the production build served on loopback. Both use fresh headless Chrome profiles with temporary screenshot directories and simulated data. They cover layout and interactions, not physical-device frame times or cellular latency.

## Historical baseline

This source archive is based on caf4b51. Use Node 24 and the supplied lockfile. Run npm ci, npm run build and npm start. Keep the existing Appwrite environment settings. Production builds generate textures, minified scripts and Brotli files. Keep the npm prebuild hook enabled. If the public domain changes, update the canonical and preview URLs in app/FestivalPage.tsx. The current domain is gyanith-next.appwrite.network.

## Local production preview

Open /?preview=1&profile=1 to show browser timings on the sample tour. The panel sends no data. Times below were taken before adding loading placeholders. They are individual observations in the same desktop browser with local assets, without cellular throttling or a real Appwrite backend. Frame submission includes JavaScript work through the first renderer call. The GPU can still be drawing when the call returns.

| Run | First content | First 3D submission |
| --- | ---: | ---: |
| Fresh origin at 390 x 844 | 348 ms | 948 ms |
| Reload at 390 x 844 | 304 ms | 797 ms |
| Desktop after mobile runs | 196 ms | 627 ms |

First render and shader setup took 273 ms on the fresh run. Initial camera and rail preparation took 41 ms, signage 33 ms and city unpacking 8 ms. These are the main areas to profile on lower-end hardware. The build yields between expensive setup stages. Train installation took 38 ms including yields on the reload. The coach loads on boarding intent and movement waits for installation. On slow connections the boarding label can remain visible longer. The gallery loads near the end of the tour.

The original seal lasts at least 2.35 seconds and can wait up to 5.5 seconds for scene readiness. The landing takes 2.7 seconds on compact displays and 3.8 seconds on desktop. Navigation and Skip intro remain available. The mobile photo tunnel stays pinned with stable viewport units. The schedule occupies a full screen, followed by native scrolling to the footer. Use the Pro Shows button to go back from About on phones.

## Fidelity and delivery

The two packed models total 1,336,339 bytes versus 2,876,189 originally. All decoded bytes match. Run node tests/delivery.mjs after a build to verify model hashes, Brotli round trips and texture pixels. The 22 selected scripts total 1,113,339 source bytes and 290,779 Brotli bytes. This is a file-size comparison, not a measured speedup over the old server.

Generated textures use lossless WebP at the original device-specific sizes. The two 768 px maps total 1.97 MB, up from 0.36 MB. On desktop the 1536 px pair adds 7.24 MB in the background. This prioritizes fidelity and may cost more on slow connections. Pre-existing JPEG, WebP, video and audio files are preserved. Original detail discarded before this project cannot be restored.

For future immutable asset changes, replace fast28 and cards1 consistently in config, script paths, tests, service worker and build output. Keep the Next server handling content negotiation. Check Vary and Content-Encoding again behind the deployed CDN.

## Checks

Production build and 19 project tests passed. Local smoke checks used an empty Appwrite fixture and included invalid origin and webhook rejection, public events and the login challenge. Payment settings and public listings now load concurrently. Live transactions, real credentials, physical phone gestures and production network latency were outside these tests.
