# Solar System Explorer walkthrough

This guide describes behavior currently implemented in the repository. Numeric values and simplified geometry are labeled where shown in the app.

## Explore the Sun-centered scene

The initial view renders the Sun, eight planets, configured moons, Ceres, Pluto, Eris, an illustrative asteroid belt, and optional sampled mission/comet paths. Drag to rotate, scroll to zoom, or select a body in the scene to focus it. The searchable catalog and focus selector provide a semantic alternative to canvas picking. The details panel shows the selected body's source/model notes and available physical values.

Use **Heliocentric constellation backdrop** to add the repository's fixed RA/Dec star patterns around the solar-system scene. This overlay is a backdrop, not a terrestrial observer's sky.

## Change simulation time

The time controls provide play/pause, a date picker, and a signed speed slider. Positive rates move forward and negative rates move backward. The panel's modeled distance, speed, and illumination values follow the selected date when that body and its data source support those quantities.

Choose **Use physical body radii** to render the Sun, planets, dwarf planets, and configured moons with radii on the planetary AU scene scale. The default mode enlarges body radii to make them easier to see. Open **Model and scale notes** for the moon-orbit multiplier and orbit/path caveats.

## Find events

Open **Events** to browse calculated lunar phases, global lunar and solar eclipses, Mercury/Venus transits, selected planet alignments, and equinoxes/solstices. Search, filter by event type, or filter to past/upcoming events. Selecting an event changes the simulation date and pauses time. Supplying observer coordinates adds local solar-eclipse results; without coordinates, only global eclipse entries are shown.

These are Astronomy Engine calculations. A global eclipse date is not a claim that an event is visible at the observer's location. Event times are presented in UTC.

## Follow a story

Choose one of the three guided stories in **Guided stories**:

- **A Tour of Our Neighborhood** visits the Sun, inner and outer planets, the Moon, and dwarf planets.
- **Solar Eclipse Geometry** uses April 8, 2024 to explain Sun–Earth–Moon alignment and what this scene does not predict.
- **Small Worlds, Long Orbits** contrasts Ceres with Eris and describes their approximate paths.

Use play/pause, previous/next, or stop. Stop restores the prior date, playback rate and state, focus, labels, and constellation visibility.

## Share a scene

Choose **Copy scene link** to copy the date, rate, play state, focus target, size mode, labels, constellation backdrop, and trajectory visibility to the current page URL. Browser Back and Forward restore URL scene state. Observer coordinates are intentionally not put into the URL.

## View the sky from an observer

Open **Observer sky and location**. Enter latitude and longitude plus an IANA time zone, then apply the coordinates. Or choose **Use my location** to ask the browser for geolocation after an explicit click. Coordinates remain in memory for the current page session.

Choose **Observer sky** to see the Sun, Moon, and planets placed by altitude and azimuth for the selected simulation time and observer. The accompanying list gives coordinates and next rise/set times in the chosen time zone. Use **Heliocentric view** to return to the 3D scene. No browser location is requested automatically.

## Explore small bodies and missions

Turn on **Show spacecraft and comet paths** to draw static, sampled trajectories for Voyager 1, Voyager 2, Cassini, Perseverance, and Halley's Comet. Search for a mission or comet to focus it and inspect its source, frame, sample window, and interpolation notes. Position markers are available only within each entry's sample dates. The paths are not live telemetry; Halley's six-month interpolation is particularly approximate near perihelion.

Pluto has an Astronomy Engine position model. Ceres and Eris currently use circular, zero-inclination illustrative paths; neither should be used for precise date prediction.

## Model limits and sources

Body sizes, planet distances, moon positions, trajectory tracks, star backdrops, and scene illumination serve different purposes. Body-size exaggeration and moon-orbit scaling are visible in the model notes. Astronomy Engine provides the planetary/event/observer calculations; JPL and NASA source links accompany configured physical values and JPL Horizons-derived trajectory samples.

Texture maps are loaded from the `threex.planets` image paths. Their upstream repository attributes its planet maps to PlanetPixelEmporium. The source and license for the local Milky Way background image are not recorded in this repository yet. External texture URLs can change or become unavailable.

## Roadmap — deferred ideas

These items are not currently implemented:

- Add sourced, date-aware orbital elements and ephemeris paths for Ceres and Eris.
- Expand the curated catalogue to other dwarf planets, asteroids, comets, spacecraft, and more moons while preserving source and validity metadata.
- Replace externally hosted textures with pinned, locally managed assets and record complete per-asset attribution.
- Add a true scale ruler, light-time calculator, orbital element inspector, and uncertainty-aware comparison visualizations.
- Improve small-screen layout and keyboard/focus behavior through explicit manual accessibility review.
- Evaluate code splitting and asset loading to reduce the production JavaScript bundle size.
