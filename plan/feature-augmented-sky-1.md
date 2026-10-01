---
goal: Add a mobile augmented-sky view aligned to the observer's phone
version: 1.0
date_created: 2026-10-01
last_updated: 2026-10-01
owner: Codex
status: 'In progress'
tags: [feature, astronomy, mobile, augmented-reality]
---

# Introduction

![Status: In progress](https://img.shields.io/badge/status-In_progress-yellow)

Add an Augmented view alongside Orbit and Sky. It uses the phone camera and orientation sensors to overlay current solar-system targets and cataloged stars in the direction the phone is pointing. The first catalog release includes every VizieR Bright Star Catalogue V/50 row with valid coordinates and visual magnitude, with source attribution and epoch-aware coordinates. It cannot represent every star or planet in the universe; it presents the locally observable sky and labels catalog and visibility limits clearly.

## 1. Requirements & Constraints

- **REQ-001**: Add a third Augmented view without changing Orbit or the existing observer-sky view.
- **REQ-002**: In Augmented view, calculate positions for the Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, and Neptune from the current wall-clock time and the user's current observer location.
- **REQ-003**: Render every valid entry in the versioned bright-star catalog as a star point, and render names for catalog entries with names. Provide magnitude filtering and selectable object details.
- **REQ-004**: Project sky objects over the rear-camera preview using phone orientation and screen rotation; provide an orientation alignment control for devices without absolute heading.
- **REQ-005**: Request camera, location, and motion/orientation only after an explicit Start action. Keep coordinates and camera frames in memory; never transmit them or include them in scene URLs.
- **REQ-006**: Stop camera tracks, sensor listeners, and animation work when the user stops Augmented view or changes modes.
- **REQ-007**: Explain permission, unsupported-device, and sensor-denied states, and retain a camera-free sky-map fallback when camera access is unavailable.
- **REQ-008**: Clearly state that catalog membership and geometric altitude do not guarantee optical visibility; weather, light pollution, daylight, and obstructions are not modeled.
- **SEC-001**: Require a secure context for browser sensor, geolocation, and camera access; invoke permission APIs from the Start button's user activation.
- **CON-001**: Use the existing React, Three.js, and Astronomy Engine dependencies; do not add a server or send sensor, location, or camera data off-device.
- **CON-002**: The source is the 9,110-row Yale Bright Star Catalogue; the app currently overlays the 9,096 rows with valid position and magnitude data. This is not every star in the universe. Other planets are not distinct resolved sky points; solar-system planets are shown, and exoplanets may only be associated with cataloged host stars.
- **GUD-001**: Preserve explicit sources, coordinate epoch, proper motion units, and dataset update instructions in the generated catalog and README.
- **PAT-001**: Follow the existing user-initiated, in-memory observer-location pattern in src/components/ui/ObserverLocation.tsx.

## 2. Implementation Steps

### Implementation Phase 1 — Catalog and sky coordinates

- GOAL-001: Provide a reproducible, attributed bright-star catalog and convert catalog coordinates into observer-local horizontal directions.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-001 | Add scripts/update-bright-stars.mjs and an npm script that retrieve VizieR V/50/catalog, validate the response and expected 9,110 rows, convert RA/Dec and proper motion into compact typed JSON, and write src/data/brightStars.json with source URL, retrieval date, J2000.0 epoch, and units. | ✅ | 2026-10-01 |
| TASK-002 | Add src/utils/brightStars.ts. Parse the generated catalog shape, propagate J2000 coordinates with proper motion, then use Astronomy Engine's J2000-to-horizontal rotation for current location and wall-clock time. Return stable IDs, names, magnitudes, azimuth, and altitude. | ✅ | 2026-10-01 |

### Implementation Phase 2 — Sensor and camera lifecycle

- GOAL-002: Acquire mobile permissions only on explicit start, align the camera to the sky, and release all resources on stop.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-003 | Add src/hooks/useAugmentedSky.ts to request absolute orientation where supported, subscribe to deviceorientation, capture a one-shot GPS location, request the environment-facing camera, expose sensor/camera/location status, and clean up listeners and tracks. Support user heading alignment when the device reports relative orientation. | ✅ | 2026-10-01 |
| TASK-004 | Add a pure camera-pose and projection utility in src/utils/augmentedProjection.ts. Convert device Euler angles and screen orientation into a Three.js camera quaternion, apply alignment correction, and project east/up/south sky vectors using a configurable horizontal field of view. | ✅ | 2026-10-01 |

### Implementation Phase 3 — Augmented view and controls

- GOAL-003: Add the camera-backed sky experience with all catalog targets and responsive mobile controls.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-005 | Add src/components/3d/AugmentedSky.tsx with an explicit start screen, local camera video, sky-object canvas, star magnitude control, heading alignment, camera-free fallback, object selection/details, lifecycle status, and model-visibility caveat. Load the large star catalog only when this view starts. | ✅ | 2026-10-01 |
| TASK-006 | Extend view-mode state and src/App.tsx with Augmented; render AugmentedSky only in this mode and ensure mode changes unmount and stop its sensors and camera. | ✅ | 2026-10-01 |
| TASK-007 | Add responsive Augmented-view styling in src/index.css and update README.md with supported object scope, permission behavior, catalog citation, coordinate model, and known limits. | ✅ | 2026-10-01 |

### Implementation Phase 4 — Repository validation

- GOAL-004: Confirm the implementation compiles cleanly and its changed files are internally consistent.

| Task | Description | Completed | Date |
|------|-------------|-----------|------|
| TASK-008 | Run npm run build, npm run lint, and git diff --check; correct implementation defects. Record real-device acceptance as pending unless iOS Safari and Android Chrome hardware are available. | ✅ | 2026-10-01 |

## 3. Alternatives

- **ALT-001**: Reuse the existing static constellation overlay as the star layer. Rejected because it has only selected line patterns, no general star catalog, no stellar magnitudes, and no epoch or proper-motion metadata.
- **ALT-002**: Bundle or query all Gaia sources in the phone client. Rejected because Gaia DR3 contains roughly 1.8 billion sources and a full catalog is neither a practical camera overlay nor a complete census of the universe.
- **ALT-003**: Replace Sky mode with an AR view. Rejected because Sky is useful on desktop and when camera or sensor permissions are unavailable.

## 4. Dependencies

- **DEP-001**: Astronomy Engine 2.1.19, already used for planetary horizontal coordinates and coordinate-frame rotations.
- **DEP-002**: VizieR Bright Star Catalogue V/50 (Hoffleit and Warren, fifth revised edition), retrieved with the CDS VizieR service and credited in the product.
- **DEP-003**: Browser Device Orientation, Geolocation, and Media Capture APIs; runtime support and permission behavior vary by device/browser.

## 5. Files

- **FILE-001**: scripts/update-bright-stars.mjs — reproducible VizieR download and catalog generation.
- **FILE-002**: src/data/brightStars.json — compact catalog data with provenance metadata.
- **FILE-003**: src/utils/brightStars.ts — proper-motion propagation and star horizontal coordinates.
- **FILE-004**: src/utils/augmentedProjection.ts — phone pose and camera projection math.
- **FILE-005**: src/hooks/useAugmentedSky.ts — explicit sensor, location, camera permission and cleanup lifecycle.
- **FILE-006**: src/components/3d/AugmentedSky.tsx — canvas/camera augmented experience.
- **FILE-007**: src/hooks/useTime.tsx and src/App.tsx — third view state and rendering.
- **FILE-008**: src/index.css, README.md, and package.json — presentation, user-facing model limits, source attribution, and catalog-update command.
- **FILE-009**: plan/feature-augmented-sky-1.md — implementation record and acceptance status.

## 6. Testing

- **TEST-001**: Run npm run build and npm run lint to validate TypeScript, production bundling, and static analysis.
- **TEST-002**: Run git diff --check and inspect catalog row count, provenance, epoch, coordinate validity, and generated bundle splitting.
- **TEST-003**: On real iOS Safari and Android Chrome devices, verify explicit permission prompts, compass heading, portrait/landscape correction, star/planet alignment, denied permissions, camera fallback, mode-exit cleanup, and session-only location handling. This manual hardware check cannot be inferred from desktop build results.

## 7. Risks & Assumptions

- **RISK-001**: Device sensor coordinate conventions, absolute-heading availability, compass calibration, camera field of view, and screen orientation vary; object overlays can be displaced on unsupported or poorly calibrated devices.
- **RISK-002**: The 9,096 plottable catalog entries are a finite bright-star catalogue, not all stars in the universe; the product must not imply otherwise.
- **RISK-003**: Camera-backed markers show modeled directions, not detected photons; clouds, daylight, light pollution, atmospheric conditions, and local obstructions are not inferred.
- **ASSUMPTION-001**: “All stars” means all entries in a fully attributed, finite bright-star catalog suitable for a mobile sky overlay. The literal universe-wide census is not known and cannot be rendered as an exact list.
- **ASSUMPTION-002**: Augmented view always uses the real current time, independent of the app's user-adjustable simulation clock.
- **ASSUMPTION-003**: Solar-system planets are shown as sky targets. Exoplanets are not presented as visually separable objects from their host stars.

## 8. Related Specifications / Further Reading

- [W3C Device Orientation and Motion](https://www.w3.org/TR/orientation-event/)
- [MDN DeviceOrientationEvent.requestPermission](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static)
- [MDN Geolocation.getCurrentPosition](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition)
- [MDN MediaDevices.getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [VizieR Bright Star Catalogue V/50](https://vizier.cds.unistra.fr/viz-bin/VizieR?-source=V%2F50%2Fcatalog)
- [CDS rules for VizieR data acknowledgement](https://cds.unistra.fr/vizier-org/licences_vizier.html)
