---
goal: Complete the solar-system exploration experience
version: 1.0
date_created: 2026-09-28
last_updated: 2026-09-28
owner: Codex
status: 'Implementation complete; manual acceptance checks pending'
tags: [feature, astronomy, interaction, education]
---

# Introduction

![Status: Implementation complete; manual checks pending](https://img.shields.io/badge/status-implementation%20complete%2Fmanual%20checks%20pending-yellow)

This plan turns the repository's existing solar-system viewer into a complete, scientifically transparent, shareable exploration experience. Work proceeds from closing broken object-selection paths through live science, date-based events, guided stories, a curated mission layer, and a location-aware sky mode. This plan covers all ranked opportunities from the repository opportunity scan.

## 1. Requirements & Constraints

- **REQ-001**: A single catalog must represent the Sun, all rendered planets, every configured moon, and configured dwarf planets using stable IDs and explicit object kinds.
- **REQ-002**: Selecting or clicking any catalog object must show matching details and focus the camera on that object's current simulated position.
- **REQ-003**: Search and object selection must be keyboard-operable and retain a semantic DOM control as an alternative to canvas picking.
- **REQ-004**: Visual-size exaggeration, moon-orbit scaling, simplified orbit models, data provenance, units, and model limits must be disclosed in the UI wherever they affect interpretation.
- **REQ-005**: Date-dependent distances, speeds, phase, and event results must use the simulation date and state their units and coordinate/observer basis.
- **REQ-006**: Share links must serialize and validate simulation date, speed, focused object, size mode, labels, and constellation visibility; invalid URL state must fall back safely.
- **REQ-007**: Events and stories must remain deterministic for a selected simulation date, and tours must support pausing, stepping, and restoring the user's prior state.
- **REQ-008**: Mission and comet additions must use a small curated dataset with source and epoch metadata. Do not make direct in-browser calls to JPL SSD APIs; JPL's published fair-use terms prohibit embedding those APIs in a website.
- **REQ-009**: Location-aware sky features must support manual location entry, request browser geolocation only after an explicit user action, and avoid persisting location without explicit consent.
- **CON-001**: Preserve the current React, TypeScript, Vite, React Three Fiber, and astronomy-engine foundation. Add dependencies only when an existing capability cannot meet a requirement.
- **CON-002**: Keep the current solar-system view usable on mobile and retain a visual-performance setting for lower-capability devices.
- **GUD-001**: Treat numerical model output and visual illustration as separate concepts; never label a simplified or deliberately rescaled value as physically exact.
- **GUD-002**: Implement in priority order, updating this plan's task state as authoritative code changes land.
- **GUD-003**: Keep the README and walkthrough aligned with shipped behavior after the feature slices settle.
- **PAT-001**: Reuse the existing TimeProvider simulation date and astronomy helpers rather than creating a second time source.
- **PAT-002**: Keep JPL-derived data source, retrieved/generated date, coordinate frame, units, and approximation notes beside each curated dataset.

## 2. Implementation Steps

### Implementation Phase 1 — Complete catalog and focus flow (P0)

- GOAL-001: Make every configured body discoverable, selectable, inspectable, and focusable.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-001 | Add a normalized catalog helper for Sun, planets, moons, and dwarf planets. Include object kind, parent ID, display name, radius, and a stable ID-to-record lookup. Add src/data/bodyCatalog.ts using the existing arrays in src/data/bodies.ts. | ✅ | 2026-09-28 |
| TASK-002 | Add a DwarfPlanet scene component that places Ceres and Eris from their configured approximate circular elements, draws their approximate paths, supports picking, and uses existing visual-size behavior. Update src/components/3d/SolarSystem.tsx and add src/components/3d/DwarfPlanet.tsx. | ✅ | 2026-09-28 |
| TASK-003 | Resolve camera targets for Sun, planet, moon, and dwarf planet; compute moon world positions from parent plus local moon position. Show Sun and moon details as well as existing planet/dwarf details. Update src/components/3d/CameraController.tsx and src/components/ui/InfoPanel.tsx. | ✅ | 2026-09-28 |
| TASK-004 | Replace the planet-only focus selector with a searchable, keyboard-operable catalog picker grouped by object kind and parent. Update src/components/ui/FocusControls.tsx. | ✅ | 2026-09-28 |

### Implementation Phase 2 — Scientific transparency and scale modes (P1)

- GOAL-002: Make visual exaggeration, model provenance, units, and approximation boundaries visible and accurate.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-005 | Add typed source and approximation metadata to catalog entries, including the fact that selected moon paths are simplified and moon orbit distances are currently multiplied for visibility. Update src/data/bodyCatalog.ts with source and approximation metadata derived from the current configured data. | ✅ | 2026-09-28 |
| TASK-006 | Rename the current size toggle to accurately describe its effect and add an in-app scale/model legend covering body-size scaling, moon-distance scaling, and simplified dwarf/moon paths. Update src/components/ui/TimeControls.tsx and add src/components/ui/ModelLegend.tsx. | ✅ | 2026-09-28 |
| TASK-007 | Replace mixed-format scientific strings with typed numeric values and units for displayed measurements, citing JPL/NASA or the underlying model in the detail panel. Update src/data/bodies.ts and src/components/ui/InfoPanel.tsx. | ✅ | 2026-09-28 |

### Implementation Phase 3 — Live science panel and comparison (P1)

- GOAL-003: Answer useful date-specific questions about the selected object and compare two objects.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-008 | Add date-dependent heliocentric distance, Earth distance where supported, orbital velocity, and lunar phase helpers with explicit units. Update src/utils/astronomy.ts. | ✅ | 2026-09-28 |
| TASK-009 | Display live values and source/model notes for the selected body; add an optional second-body comparison for radius, mass, orbital period, distance, and other available fields. Update src/components/ui/InfoPanel.tsx and use src/data/bodyCatalog.ts for comparison choices. | ✅ | 2026-09-28 |

### Implementation Phase 4 — Shareable simulation scenes (P1)

- GOAL-004: Restore and share a deterministic simulation setup through the URL.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-010 | Add a URL-state codec for date, playback rate, focus ID, size mode, labels, and constellation visibility; validate values against the catalog and use UTC date strings. Add src/utils/sceneUrl.ts. | ✅ | 2026-09-28 |
| TASK-011 | Hydrate initial simulation state from the URL, update browser history on intentional changes, respond to Back/Forward, and expose a Copy scene link action. Update src/hooks/useTime.tsx, src/App.tsx, and src/components/ui/TimeControls.tsx. | ✅ | 2026-09-28 |

### Implementation Phase 5 — Astronomical event explorer (P1)

- GOAL-005: Replace static historical-only presets with searchable past and upcoming events.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-012 | Add event query helpers for Moon phases, global/local eclipses, Mercury/Venus transits, planetary conjunctions/oppositions, and seasons using astronomy-engine functions available in the installed library. Add src/utils/events.ts. | ✅ | 2026-09-28 |
| TASK-013 | Replace the fixed preset array with a date-aware event list. Selecting an event must set simulation time, pause playback, focus a relevant body, and show event context and observer limitations. Update src/components/ui/TimeControls.tsx and add src/components/ui/EventExplorer.tsx. | ✅ | 2026-09-28 |

### Implementation Phase 6 — Guided scientific stories (P2)

- GOAL-006: Let users step through explanatory, linkable exploration sequences.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-014 | Define data-driven story steps with title, narration, target body, simulation date/rate, camera target, and optional overlay settings. Add src/data/stories.ts. | ✅ | 2026-09-28 |
| TASK-015 | Add play, pause, next, previous, and stop controls; capture and restore prior focus, time rate, labels, constellation state, and playback state. Update src/components/3d/TourController.tsx and src/components/ui/FocusControls.tsx; add src/components/ui/StoryControls.tsx. | ✅ | 2026-09-28 |

### Implementation Phase 7 — Curated comets and spacecraft (P2)

- GOAL-007: Add a small, source-documented sample of small bodies and mission trajectories.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-016 | Create a static data schema and initial curated entries for Pluto, Halley's Comet, Voyager 1, Voyager 2, Cassini, and Perseverance with source, epoch, units, validity window, and approximation metadata. Add src/data/missions.ts and src/data/smallBodies.ts. | ✅ | 2026-09-28 |
| TASK-017 | Render the curated trajectories and current simulated positions behind a visibility toggle; add catalog selection and detail cards; clearly communicate data validity and avoid unsupported live updates. Add src/components/3d/MissionTrajectory.tsx and update src/components/3d/SolarSystem.tsx, src/data/bodyCatalog.ts, src/components/ui/FocusControls.tsx, and src/components/ui/InfoPanel.tsx. | ✅ | 2026-09-28 |

### Implementation Phase 8 — Observer sky mode (P2)

- GOAL-008: Show the selected date from a terrestrial observer's point of view.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-018 | Add manual latitude/longitude/time-zone input and an explicit geolocation request; store location only in memory by default. Add src/components/ui/ObserverLocation.tsx and update src/hooks/useTime.tsx. | ✅ | 2026-09-28 |
| TASK-019 | Add a view mode using Astronomy Engine horizontal coordinates to show visible planets, horizon, azimuth/altitude, and rise/set times. Label the existing heliocentric constellation view separately. Add src/components/3d/ObserverSky.tsx and update src/components/ui/FocusControls.tsx. | ✅ | 2026-09-28 |

### Implementation Phase 9 — Product documentation (P2)

- GOAL-009: Describe shipped functionality and clearly separate approximate, measured, and future capabilities.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-020 | Replace the stock Vite README with product overview, controls, model/scale limitations, data and texture attribution, local development commands, and deployment information. Update README.md. | ✅ | 2026-09-28 |
| TASK-021 | Rewrite walkthrough.md so it lists only currently implemented behavior and place deferred ideas in a separate clearly labeled roadmap section. Update walkthrough.md. | ✅ | 2026-09-28 |

## 3. Alternatives

- **ALT-001**: Add every known asteroid, moon, comet, and spacecraft immediately. This is deferred because it creates substantial data-update, performance, and provenance work before core navigation and learning are complete.
- **ALT-002**: Query JPL APIs directly from browser components. This is rejected because JPL's published SSD API fair-use policy says not to embed its APIs in a website.
- **ALT-003**: Keep dwarf planets as static information only. This is rejected because it leaves catalog entries impossible to explore and inconsistent with the existing planet interactions.
- **ALT-004**: Build an independent time/event state store. This is rejected because it would diverge from the existing TimeProvider and make shared scenes inconsistent.

## 4. Dependencies

- **DEP-001**: Existing astronomy-engine dependency for planetary positions and supported event, phase, and observer calculations.
- **DEP-002**: Existing React Three Fiber and drei scene components for rendering, picking, labels, and camera controls.
- **DEP-003**: JPL/NASA public planetary and mission data, used as cited curated inputs with an appropriate generation workflow and without direct browser embedding of JPL SSD APIs.

## 5. Files

- **FILE-001**: src/data/bodies.ts — typed body and measurement source records.
- **FILE-002**: src/data/bodyCatalog.ts — normalized selectable object catalog and stable lookup.
- **FILE-003**: src/components/3d/SolarSystem.tsx and src/components/3d/DwarfPlanet.tsx — render selectable primary and dwarf planets.
- **FILE-004**: src/components/3d/CameraController.tsx — follow all supported object kinds.
- **FILE-005**: src/components/ui/FocusControls.tsx and src/components/ui/InfoPanel.tsx — search, selection, and object detail UI.
- **FILE-006**: src/utils/astronomy.ts, src/utils/measurements.ts, and src/utils/events.ts — date-dependent measurements and event queries.
- **FILE-007**: src/utils/sceneUrl.ts, src/hooks/useTime.tsx, and src/App.tsx — validated URL-state hydration, serialization, and history synchronization.
- **FILE-008**: src/data/stories.ts, src/components/3d/TourController.tsx, and src/components/ui/StoryControls.tsx — story data and guided playback.
- **FILE-009**: src/data/missions.ts, src/data/smallBodies.ts, and src/components/3d/MissionTrajectory.tsx — curated mission and comet rendering.
- **FILE-010**: src/components/ui/TimeControls.tsx, src/components/ui/ModelLegend.tsx, and src/components/ui/EventExplorer.tsx — scale explanation, event discovery, and share entry points.
- **FILE-011**: src/components/ui/ObserverLocation.tsx, src/components/3d/ObserverSky.tsx, and src/components/3d/Constellations.tsx — observer-based sky display.
- **FILE-012**: README.md and walkthrough.md — product documentation.

## 6. Testing

Manual acceptance checks below are a verification plan; they were not run during this implementation pass.

- **TEST-001**: Manually verify Sun, each planet, a moon, Ceres, and Eris can be found, selected, clicked, followed by the camera, and matched to the correct detail content.
- **TEST-002**: Verify the model legend explains body-size modes, the 50x moon-distance multiplier, simplified paths, units, and sources without claiming unsupported precision.
- **TEST-003**: At multiple simulation dates, verify dynamic values and event results change consistently with the selected date and show units and observer basis.
- **TEST-004**: Copy a scene link into a fresh page, confirm the expected date/rate/focus/toggles restore, then use Back/Forward and invalid URL values.
- **TEST-005**: Verify story pause/step/stop behavior and restoration of prior simulation and display state.
- **TEST-006**: Verify curated mission/comet positions carry source and validity metadata and work without a browser request to JPL SSD APIs.
- **TEST-007**: Verify observer coordinates remain in memory by default, browser location is requested only after user action, and sky outputs use the chosen location and simulation time.
- **TEST-008**: Run the existing production build and lint commands after implementation; do not use visual snapshots as proof of scientific correctness. **Completed:** `npm run build`, `npm run lint`, and `git diff --check` passed. Vite reports the main JavaScript chunk is above 500 kB.

## 7. Risks & Assumptions

- **RISK-001**: Mixed coordinate frames can produce plausible-looking but incorrect relative positions. Keep reference-frame conversion explicit and validate overlays against known dates.
- **RISK-002**: Ceres/Eris' current orbital radius and period support only a deliberately approximate circular orbit. Show approximation metadata and replace with sourced elements before making precision claims.
- **RISK-003**: Curated mission trajectories can become stale. Every entry must include its epoch and validity interval and must not be presented as live beyond that interval.
- **RISK-004**: Expanded geometry, labels, and overlays can reduce frame rate on mobile. Preserve existing mobile quality reductions and add independent visibility toggles.
- **RISK-005**: Third-party texture URLs can fail or change. Document attribution and provide graceful loading/fallback behavior before expanding the object set.
- **ASSUMPTION-001**: The intended product is an approachable educational solar-system sandbox, based on the current feature set and walkthrough.
- **ASSUMPTION-002**: Existing body selections, visual controls, and simulation date remain the source of truth as each feature is added.

## 8. Related Specifications / Further Reading

- Repository opportunity evidence: src/components/3d/SolarSystem.tsx, src/components/3d/CameraController.tsx, src/components/ui/InfoPanel.tsx, src/components/ui/FocusControls.tsx, src/data/bodies.ts, src/utils/astronomy.ts, and walkthrough.md.
- JPL planetary physical parameters: https://ssd.jpl.nasa.gov/planets/phys_par.html
- JPL Horizons API documentation: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- JPL SSD API fair-use policy: https://ssd-api.jpl.nasa.gov/doc/index.php
- Astronomy Engine JavaScript API: https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md
- NASA Eyes interactive solar system: https://science.nasa.gov/eyes/
