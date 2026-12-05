# Portfolio V12.1 — The Art of Becoming

A focused refinement of V12, preserving all ten chapters, the colour palette, photographs, original signature, project demonstrations, social links and contextual Dynamic Island.

## Media performance update
- Active photos are converted to WebP (including the finale portrait). Use the new WebP paths in HTML, JS, data.json and fragment backgrounds. Mobile gallery thumbnails use 800px maximum dimensions; the photo viewer opens the full-size version.
- Hero images load eagerly, other images use lazy loading and asynchronous decoding. Upcoming chapters are warmed incrementally after initial rendering, respecting data saver. Finale particle preparation runs during idle time.
- The original soundtrack is re-encoded at 112 kbps MP3 and preloads on page entry. Sound preference defaults to on, persists locally, and starts automatically where browsers allow it. Otherwise the first permitted tap/click/key interaction starts it. The sound button turns it off/on. Volume fades on supporting browsers.
- GitHub Pages needs no Node.js. The root source is authoritative; dist was regenerated from it. When replacing the finale photo, update its HTML src; the animation uses the same image.
- Validation: JavaScript syntax, static build, media references and local HTTP WebP MIME type checked. Automated navigation was blocked by the browser environment, so actual playback/autoplay, visual animation and live network performance remain unverified.

## Experimental Spatial Edition

A content-only scroll camera adds perspective at chapter boundaries, depth-plane movement, magazine tilt, directional typography-strip shadows, perspective project cards, network movement, and lightweight photo parallax. The existing sticky stages, gradient seam, route SVGs, gallery board, and final portrait remain separate from the camera. Mobile uses reduced camera strength and disables card tilt; reduced-motion disables the camera. The thinner signature energy stroke is restored. The media and soundtrack optimization are unchanged.

Validation: Node syntax and production build passed. Actual screenshots were captured at 1440 × 900 and 390 × 844 using an in-memory Chromium preview with embedded original optimized photos. No uncaught JavaScript errors were observed during the screenshot traversal. Local browser navigation was blocked by the test environment; external icon fonts and soundtrack were not loaded in the preview harness. Full native-browser scrolling performance, interaction regression, GPU rendering, and exact seam continuity are not yet verified. Form depth uses directional shadows and plane perspective rather than converting the SVG slices into a true 3D mesh.

### Spatial Life exhibition (preview variant)
The Life chapter rotates its four existing photographs through a large foreground print and three smaller stacked prints as scroll progress changes. Reverse scrolling reverses the sequence. The Dynamic Island's perspective action advances the selection; all photographs retain their existing full-size viewer. No new media dependencies. Mobile has all four images and reduced-motion uses immediate position changes. Build and four focus states at desktop/mobile sizes verified in the in-memory Chromium harness; live-device performance remains unverified.

## Spatial Continuity experiment
Adds a scroll-driven Voyager marker masked by the existing thread content-exclusion mask, and a small desktop-only shared wireframe sculpture whose geometry and colour evolve by chapter. The marker's path sampling is cached in screen space to match the non-scaling stroke dash. Both decorative elements are disabled for reduced motion; the sculpture fades out for the finale. No additional assets or libraries. All prior spatial and Life exhibition changes retained. In-memory Chromium traversal tested at 1440×900 and 390×844 with no uncaught JS errors; marker positions verified at two scroll positions. Full live-device performance, all controls and seam pixel regression remain unverified.

## Gravity Typography — final spatial edition
Replaces the looping ambient letter rain with scroll-controlled, chapter-specific typography. Edit `gravityWords` in `app.js` to change the ten words (in chapter order): ORIGIN, WHY, UNFOLD, CREATE, EVOLVE, BUILD, CONNECT, LIVE, REMEMBER, BECOMING. Each letter has a deterministic curved fall, 3D rotation, acceleration, damped bounce and final position. Poses use existing local chapter progress, so they freeze and reverse with scroll; all letters settle by 77% progress. Each chapter's stage owns its floor. The effect is decorative, pointer-transparent and behind the route and content, with the finale behind the signature. Reduced-motion disables it. Font sizes fit the full word on one line, especially on narrow screens. Desktop opacity 11.5%, mobile 10.5%, finale 10%. No extra libraries or assets.

The approved Life photo exhibition (preview 07, chapter 08 / 10) and its four focus states, spatial camera, Voyager, continuity sculpture, media optimizations, original signature and exact updated closing quote are retained.

Validation: Node syntax and production build pass. In-memory Chromium at 1440×900 and 390×844 verified all ten chapter words, settled positions, freeze and reverse behavior, all four Life photo states, reduced-motion behavior and zero uncaught JavaScript errors. Direct browser navigation was blocked by the environment; the harness embedded local CSS, JS and photos and omitted external icons and audio. Full live-device performance, real network loading and exhaustive interactions remain unverified.
