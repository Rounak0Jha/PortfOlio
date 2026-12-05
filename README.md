# Portfolio V12.1 — The Art of Becoming

A focused refinement of V12, preserving all ten chapters, the colour palette, photographs, original signature, project demonstrations, social links and contextual Dynamic Island.

## Media performance update
- Active photos are converted to WebP (including the finale portrait). Use the new WebP paths in HTML, JS, data.json and fragment backgrounds. Mobile gallery thumbnails use 800px maximum dimensions; the photo viewer opens the full-size version.
- Hero images load eagerly, other images use lazy loading and asynchronous decoding. Upcoming chapters are warmed incrementally after initial rendering, respecting data saver. Finale particle preparation runs during idle time.
- The original soundtrack is re-encoded at 112 kbps MP3 and preloads on page entry. Sound preference defaults to on, persists locally, and starts automatically where browsers allow it. Otherwise the first permitted tap/click/key interaction starts it. The sound button turns it off/on. Volume fades on supporting browsers.
- GitHub Pages needs no Node.js. The root source is authoritative; dist was regenerated from it. When replacing the finale photo, update its HTML src; the animation uses the same image.
- Validation: JavaScript syntax, static build, media references and local HTTP WebP MIME type checked. Automated navigation was blocked by the browser environment, so actual playback/autoplay, visual animation and live network performance remain unverified.
