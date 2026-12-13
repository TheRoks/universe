# Solar System Explorer

A browser-based solar-system sandbox built with React, TypeScript, Vite, React Three Fiber, Three.js, and Astronomy Engine. Explore modeled bodies in a Sun-centered 3D scene, inspect date-dependent measurements and events, follow guided stories, or view the sky from an observer's location and phone direction.

## Features

- Search and focus the Sun, eight planets, configured moons, Ceres, Pluto, Eris, Halley's Comet, Voyager 1 and 2, Cassini, and Perseverance.
- Follow the device clock in Live mode, or set the simulation date and playback rate, pause and reverse time.
- Focus Earth and pin a city or click the globe to inspect daylight, local sunrise and sunset, or open the sky from that location at the same instant.
- Inspect physical properties with units and links to their JPL/NASA sources; see modeled distances, speeds, and illumination for the selected date.
- Explore one TESS transit of WASP-18 b with measured flux, uncertainties, and a fitted schematic. [NASA TESS GI Office corrected data](https://github.com/tessgi/JWST-ERS-Support/tree/597c8471cc1b547fd2322a0d50a968f667a81675/lightcurve_data) use the bundled MIT notice. The fit uses the [Wong et al. transit ephemeris](https://ntrs.nasa.gov/citations/20210011500). Regenerate the bins with `python3 scripts/prepare-wasp18-transit.py <csv>`.
- Replay the May 2024 solar storm using NASA event observations, definitive GFZ Kp intervals, and tagged archive images. Request a separate recent NOAA estimate through the site’s read-only NOAA route, supported on Vercel and Cloudflare Pages.
- Replay Apophis’s April 2029 flyby. Compare its predicted path with a straight-line continuation and the geostationary orbit radius. Scrub or share an instant from the close approach. Local visibility shows the geometric horizon footprint, city altitude and motion, estimated brightness from ESA photometric parameters, and the Sun’s altitude at the same instant.
- Trace the Big Dipper from Earth, then orbit its measured 3D pattern. Explore 48 nearby Gaia sources, inspect their parallaxes and distance ranges, and see the approximate year their light left relative to the scene clock.
- Open Observed Earth to replay recent GOES-East, GOES-West, and Himawari-9 infrared frames. Select a satellite to center its coverage and consult the NASA GIBS temperature scale. Each feed uses its own observation timestamps. Published blank images are skipped, and the scene clock remains separate.
- On Earth or the Moon, higher-resolution NASA surface imagery loads as you approach. Select lunar landmarks or examine Saturn’s ring opening as seen from Earth.
- Measure elevation profiles across Tycho crater, switch between LROC surface color and elevation, and scrub lunar illumination. The Tycho asset crops pixels (2616, 2056) through (2775, 2207) from NASA SVS LDEM16 unsigned data and subtracts the 20,000 sample offset. It stores 160 × 152 little-endian signed half-meter heights relative to 1,737.4 km.
- Switch between 3D terrain and measured contour maps for Olympus Mons and Tycho. The field guides preserve the scene instant between landmarks and show distance scales and linked USGS geologic annotations.
- Inspect a measured sample in either terrain or its elevation profile and see its position in both views. Select a point on the Tonight or mission charts to jump to that instant.
- Explore Olympus Mons in a measured 3D terrain view, switch between true and exaggerated relief, and draw a profile across the caldera or summit. The [NASA PDS MOLA product](https://pds-geosciences.wustl.edu/missions/mgs/megdr.html) `meg016/megt90n000eb.img` supplies median elevation in meters above the areoid. The bundled little-endian crop uses zero-based source rows [1024, 1264) and columns [3472, 3744). MOLA interpolates grid cells without observations.
- Compare June and December at the same UTC hour on Earth, or scrub Venus’s Earth-view phase and apparent diameter through the year.
- Compare available radii, masses, and current distances in body details. Open View side by side to see globes at a common physical scale and compare mean diameter, estimated gravity, or day length with an optional Earth reference.
- Browse past and upcoming lunar phases, eclipses, transits, planetary alignments, and seasons. Setting an observer location adds local solar-eclipse predictions.
- Replay the 2 August 2027 total solar eclipse from orbit or the ground. The eclipse globe uses physical Sun–Moon–Earth geometry on a spherical Earth; local contact times use Astronomy Engine and link to the NASA GSFC reference predictions.
- Carry a selected eclipse instant and site from the path map to the ground and into Orbit. Carry Jupiter and its selected moon event between Tonight, the telescope, and Orbit. The simulation timeline marks the handoff so you can reopen the originating view at that instant.
- Compare the 8 April 2024 total, 6 February 2027 annular, and 2 August 2027 total eclipses in the atlas. Read conditions at two locations at a shared UTC instant, open local peak, or export calendar events. Eclipse Predictions by Fred Espenak, NASA’s GSFC. Local contact times are estimated by Astronomy Engine.
- Follow three guided stories about the solar-system layout, eclipse geometry, and small worlds.
- Scrub the 2027 eclipse shadow in the opening view and open that exact instant in the replay. Free orbit, Earth now, Tonight from here, and Voyager’s signal remain available from the opening view. Share Light Travel with its exact anchor timestamp and signal source.
- Copy a scene URL with its view and clock. The telescope, Mars horizon, eclipse replay and Tycho atlas links use the selected instant. Observer coordinates stay private. Observed Earth fetches recent satellite frames on opening. Shared links and saved scenes also restore the selected worlds, stellar view, or satellite feed and its opacity.
- Enter latitude, longitude, and an IANA time zone for the observer-sky view, or request browser location explicitly. Coordinates stay in memory and are not included in scene links.
- Descend from Mars orbit to Gale Crater. Compare modeled Earth and Moon positions, light delay, and apparent solar time to [Curiosity Mastcam PIA17936](https://science.nasa.gov/resource/bright-evening-star-seen-from-mars-is-earth/). Wipe between the archived image and nominal camera framing, and inspect published instrument geometry and distance. The modeled skyline, framing, and capture time are approximate. Photo credit NASA/JPL-Caltech/MSSS/TAMU.
- Open Jupiter’s telescope view from Orbit or Tonight. Set the field of view, scrub Jupiter and the Galilean moons at their apparent angular separations, and check approximate transits, shadow transits and occultations with local viewing conditions.
- Plan a night in Sky with up to three suggested targets, local times, compass directions, lunar separation and illumination, and a linked altitude chart. Open a selected target in live AR or request hourly Open-Meteo cloud estimates using rounded observer coordinates. The estimates use civil twilight and a clear horizon.
- Browse a planet’s local annual visibility in a weekly heatmap, switching between civil and astronomical twilight thresholds. Each column samples one night with Astronomy Engine at hourly intervals. Select a night to jump to its highest qualifying time in Sky.
- Compare the Moon’s phase and orientation from two observers at one instant. Switch between local vertical and celestial north, inspect each site’s lunar altitude and apparent diameter, or jump to the next major phase. The Three.js disks use NASA LRO surface imagery and Astronomy Engine lunar geometry.
- Start the mobile Augmented view to align the camera with the live sky, including all valid entries from the bundled Bright Star Catalogue and the Sun, Moon, and eight planets.
- Replay the Jupiter, Neptune, and Titan flybys of Voyager 1, Voyager 2, and Cassini from their mission details. Scrub spacecraft motion relative to the encounter body, see recorded closest approach, and inspect modeled one-way signal time and data coverage.
- Follow a modeled signal from the Sun, Mars, or Voyager 2, using emission and reception clocks. Light Travel uses barycentric Earth and source positions and supports instantaneous round-trip reflection. The Sun and Mars are treated as point sources. Voyager 2 positions are sampled, so coverage is limited to the trajectory window.
- Toggle the curated spacecraft and comet trajectories.

## Controls

- **Experiences:** open the searchable gallery from any view to find visualizations by name, subject, or object.
- **Saved scenes:** use Save scene by the share controls to keep a paused UTC instant. Reopen or remove saved scenes in Experiences. The list is local to this browser.
- **Explore bodies:** search by name or kind, choose a focus target, show labels, and toggle trajectory and constellation overlays.
- **Sun direction:** open Layers & tools to draw an arrow toward the Sun from the selected planet.
- **Orbit visual quality:** open Layers & tools to choose Automatic, High detail, or Lower GPU use. The setting is saved in this browser.
- **Time controls:** choose **Live** to follow the current time in Orbit and Sky. Turn it off to pause at the current time, or choose a date or event to explore it. In simulation mode, play or pause, choose a date, set a rate from −365 to +365 simulation days per real second, open the event explorer, change body-size mode, and copy a scene link.
- **Details panel:** inspect sources and date-dependent values, then choose another object for comparison.
- **Observer sky and location:** apply manual coordinates and a time zone or explicitly request browser geolocation, then choose the observer-sky view.
- **Augmented sky:** on a supported mobile browser over HTTPS, start the view to request camera, location, and compass/motion access. Align the heading to geographic north if the browser only provides relative orientation. Turn off the camera to use a dark sky background.
- **Scene navigation:** drag to rotate, scroll to zoom, and click a rendered object to focus it.

## Model and data limits

The 3D view is a navigable model, not a literal scale rendering. In the visibility mode body radii are enlarged; physical-radius mode uses the same AU-to-scene scale as planetary positions, which makes the bodies extremely small. Moon orbit distances are enlarged 50×. Several moon paths are circular and flat, while Ceres and Eris use illustrative circular orbits. Pluto and the major planets use Astronomy Engine positions.

Voyager, Cassini, Perseverance, and Halley paths are static JPL Horizons samples, linearly interpolated only inside their published sample windows. The three featured flybys include hourly samples over three days and five-minute samples close to encounter. Replay diagrams use spacecraft and target vectors with center of the target as origin, projected onto the approach plane. NASA’s recorded closest approach is listed separately. They are not live spacecraft navigation data. Halley's path uses six-month samples and is especially approximate around perihelion. Selecting a mission or comet outside its data window produces no position.

Orbit shows the bright-star catalog at fixed FK5 J2000 coordinates, with apparent magnitude controlling the rendered brightness. The **Heliocentric constellation backdrop** adds fixed pattern lines. The Milky Way image supplies diffuse background light. It is not a location-aware night sky. The separate observer-sky view calculates topocentric azimuth, altitude, and rise/set times for the Sun, Moon, and planets using the entered location and simulation time. It is a model prediction, not a weather, horizon-obstruction, or visibility service.

Augmented view uses the real current time and GPS location for its live projection. It plots all 9,096 valid entries retrieved from the Yale Bright Star Catalogue (BSC5, VizieR V/50), including proper-motion propagation from the catalogue's FK5 J2000.0 epoch. It also plots the Sun, Moon, and eight solar-system planets. This finite bright-star catalogue is not a census of every star in the universe; exoplanets are not separate resolved points in the sky. The camera frames remain local to the browser. The display does not detect clouds, daylight, light pollution, or obstructions, and phone compass/camera calibration can shift overlay positions.

The eight major planets use date-dependent poles and rotation angles in the same J2000 equatorial frame as the Sun and their orbits. Earth’s cloud texture shares its surface orientation. Several planetary maps have approximate longitude registration. Orbit renders soft eclipsing shadows using body positions and radii in the scaled model. Event and planetary calculations use Astronomy Engine. Global eclipse dates do not imply local visibility. Local solar-eclipse results are computed only after observer coordinates are supplied. Approximation notes and date validity are shown with the relevant body or view.

## Data and asset attribution

- Planet and dwarf-planet mean radii, masses, and sidereal rotations link to the [JPL Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html). Moon mean radii link to the [JPL Satellite Physical Parameters](https://ssd.jpl.nasa.gov/sats/phys_par/sep.html).
- Mean temperatures link to NASA's [Solar System Temperatures](https://science.nasa.gov/resource/solar-system-temperatures/). The giant-planet values refer to an atmospheric pressure level comparable to Earth's sea level, not a solid surface.
- Sampled mission and comet vectors were generated from [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/); the static samples and their frame, interval, and validity metadata are in `src/data/missions.ts` and `src/data/smallBodies.ts`. Featured flyby data in `src/data/flybySamples.json` use heliocentric J2000 ecliptic geometric vectors in AU with UT timestamps. Spacecraft Horizons identifiers are −31, −32, and −82. Encounter body identifiers are 599, 899, and 606. The 3D scene rotates those vectors to the J2000 equator. This app does not call JPL SSD APIs from the browser.
- Orbit and Augmented view use the [Bright Star Catalogue, 5th Revised Edition (Hoffleit & Warren, 1991), VizieR V/50](https://vizier.cds.unistra.fr/viz-bin/VizieR?-source=V%2F50%2Fcatalog), provided by CDS Strasbourg. The catalog file contains its retrieval date, coordinate frame, epoch, proper-motion units, and VizieR acknowledgement. Regenerate it with `npm run data:update-bright-stars`.
- The Apophis flyby bundles [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) orbit solution 220 from 12 December 2026. Query settings were `COMMAND='99942;'`, `CENTER='500@399'`, `EPHEM_TYPE='VECTORS'`, `REF_PLANE='FRAME'`, `VEC_TABLE='2'`, `OUT_UNITS='KM-S'`, `TIME_TYPE='UT'`, `START_TIME='2029-04-13 12:00'`, `STOP_TIME='2029-04-14 08:00'` and `STEP_SIZE='5 m'`. The app uses cubic Hermite interpolation with position and velocity and estimates closest approach by minimizing Earth-center distance. The altitude uses a spherical mean radius. JPL Horizons treats future UT as predicted UTC with future leap seconds still unknown. The [JPL SBDB close-approach table](https://ssd-api.jpl.nasa.gov/doc/cad.html) reports its event time in TDB.
- Stellar neighborhood uses the [Hipparcos new reduction, VizieR I/311](https://cdsarc.cds.unistra.fr/viz-bin/cat/I/311), HIP 54061, 53910, 58001, 59774, 62956, 65378 and 67301, and [Gaia DR3](https://www.cosmos.esa.int/web/gaia/data-release-3) from ESA/Gaia/DPAC. The fixed ICRS coordinates are from catalog epochs 1991.25 and 2016.0 respectively. Distances use inverse parallax, and ranges apply the same conversion to parallax ± its reported standard error.
  The Gaia sample was retrieved from the ESA TAP service with `SELECT TOP 48 source_id,ra,dec,parallax,parallax_error,phot_g_mean_mag,bp_rp FROM gaiadr3.gaia_source WHERE parallax >= 50 AND parallax_over_error >= 20 AND phot_g_mean_mag IS NOT NULL AND visibility_periods_used >= 9 ORDER BY parallax DESC`.
- Bundled Orbit planet and Sun maps and the illustrative Milky Way backdrop are derived from [Solar System Scope by INOVE](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 2K JPEGs were retrieved from the [credited copy in solar-simulator](https://github.com/elymas/solar-simulator/tree/d34a9f973a7c4ad683eeb7d080b0accaba81e840/public/textures) and converted to WebP. Earth and the Moon use the NASA maps below. Placeholder moons and dwarf planets use the lunar map for illustration.
- Earth relief, reflectance and clouds and the Saturn/Uranus ring masks and colors use [threex.planets assets at a fixed commit](https://github.com/jeromeetienne/threex.planets/tree/3de707594b1178ba32c62199bf29efdf90f59cf0/images), attributed upstream to PlanetPixelEmporium.
- Close-up imagery uses the [NASA Earth Observatory Blue Marble February 2004 composite](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/) and [NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) LROC color and LOLA relief maps. Lunar landmark coordinates are rounded and use [IAU planetary nomenclature](https://planetarynames.wr.usgs.gov/). The Saturn diagram uses [NASA Saturnian ring dimensions](https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html).
- The Earth night layer uses the [NASA Earth Observatory Black Marble 2016 grayscale composite](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/), resized to 2048 pixels wide. Its imagery represents 2016. The day–night line and sunrise/sunset are modeled for the scene date.

## Local development

Requires Node.js and npm.

```sh
npm install
npm run dev
```

Available scripts:

```sh
npm run build   # TypeScript project build and optimized Vite output
npm run lint    # ESLint
npm run preview # Serve the built dist/ directory locally
npm run data:update-bright-stars # Refresh the attributed bright-star catalog from VizieR
```

## Cloudflare Pages

`wrangler.jsonc` declares the Pages project name `planets` and build output directory `dist`. After building and authenticating Wrangler for the intended Cloudflare account/project, deploy the static output with:

```sh
npm run build
npx wrangler pages deploy dist --project-name=planets
```

Cloudflare Pages also supports connecting the repository for branch-based builds and preview deployments. Confirm the Pages dashboard's project name, production branch, and build settings before publishing; this repository does not contain a deployment workflow or evidence of a current hosted deployment. See Cloudflare's [Wrangler Pages deployment reference](https://developers.cloudflare.com/workers/wrangler/commands/pages/) and [Git integration guide](https://developers.cloudflare.com/pages/configuration/git-integration/).
