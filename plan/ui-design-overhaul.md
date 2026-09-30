# Solar System Explorer UI redesign

## Direction

Make the existing astronomy experience feel like a cinematic, high-end observatory: keep the 3D model as the main canvas, use a restrained midnight palette with cyan and solar-gold accents, and organize every control into a shared responsive system. Preserve the current scientific caveats, observer-location consent, scene URL behavior, event calculations, and story state restoration.

## Ranked implementation plan

| Priority | Work | Completion evidence |
|---|---|---|
| P0 | Replace the independent overlays with a shared app header, responsive exploration/details panels, and a playback dock that reserve space for one another. | Desktop panels no longer cover each other; compact screens open panels on demand as a single drawer. |
| P1 | Establish shared typography, color, spacing, surface, control, focus, and motion tokens. | UI components use the same visual language and keyboard states. |
| P1 | Rework the time UI into a timeline with date scrubbing, playback, speed, event access, and secondary appearance/sharing controls. | Existing date, speed, event, scale, model notes, and copy-link functions remain reachable. |
| P1 | Rebuild the body inspector around scannable identity, key facts, live measurements, and expandable provenance/comparison. | Catalog selection still drives correct details and measurements; science notes remain visible on demand. |
| P2 | Simplify discovery around search and popular targets; group layers, location, and guided stories as optional tools. | Search, full catalog, toggles, observer mode, and all story actions remain reachable. |
| P2 | Improve scene labels and mode framing so the selected body and solar-system geometry read clearly. | Labels have consistent contrast and selected-body emphasis without altering model data. |
| P2 | Refine event, observer-sky, and story controls for the shared design system and small screens. | These flows use the same panels, inputs, buttons, and typography. |

## Constraints

- Do not change astronomical calculations, curated source data, or claims about model precision as part of visual restyling.
- Keep the geolocation request behind an explicit user action and keep coordinates in memory by default.
- Keep the React, Vite, and React Three Fiber stack; add no dependency for styling.
- Do not add tests or run the test suite for this UI task unless requested. Use the production build, lint, and visual inspection as implementation checks.

## Progress

- [x] Inspect current implementation and establish the design direction.
- [x] Implement the coordinated application shell and design tokens.
- [x] Restyle discovery, details, timeline, events, stories, model notes, and observer controls.
- [x] Improve 3D labels and view-mode framing.
- [x] Run build/lint checks and inspect desktop and compact layouts in the browser.

## Validation

- `npm run build` passed. Vite reports that the existing main JavaScript chunk is larger than 500 kB after minification.
- `npm run lint` passed with the existing stale `baseline-browser-mapping` data warning.
- `git diff --check` passed.
- Browser review covered the wide layout, a 768 px tablet layout, the 651 px breakpoint edge, and a 390 px mobile layout. The 651 px review found and verified a two-row header fix; compact drawers and the event explorer now open one at a time.
- Observer sky empty state, guided journeys, and observer-location controls were visually inspected. Location permission was not requested.
- Automated tests were not run for this visual redesign.
