import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { FeaturedScenes } from './components/ui/FeaturedScenes';
import { parseSceneUrl } from './utils/sceneUrl';
import { TimeProvider, useTime, type ViewMode } from './hooks/useTime';
import { ExperienceLibrary } from './components/ui/ExperienceLibrary';
import { SceneUrlSync } from './components/ui/SceneUrlSync';

type CompactPanel = 'explore' | 'details' | null;

const Scene = lazy(() => import('./components/3d/Scene').then((module) => ({ default: module.Scene })));
const ObserverSky = lazy(() => import('./components/3d/ObserverSky').then((module) => ({ default: module.ObserverSky })));
const TimeControls = lazy(() => import('./components/ui/TimeControls').then((module) => ({ default: module.TimeControls })));
const FocusControls = lazy(() => import('./components/ui/FocusControls').then((module) => ({ default: module.FocusControls })));
const InfoPanel = lazy(() => import('./components/ui/InfoPanel').then((module) => ({ default: module.InfoPanel })));
const TransitExplorer = lazy(() => import('./components/ui/TransitExplorer').then((module) => ({ default: module.TransitExplorer })));
const SolarStorm = lazy(() => import('./components/ui/SolarStorm').then((module) => ({ default: module.SolarStorm })));
const MarsTerrainAtlas = lazy(() => import('./components/ui/MarsTerrainAtlas').then((module) => ({ default: module.MarsTerrainAtlas })));
const MoonPerspectives = lazy(() => import('./components/ui/MoonPerspectives').then((module) => ({ default: module.MoonPerspectives })));
const PlanetVisibility = lazy(() => import('./components/ui/PlanetVisibility').then((module) => ({ default: module.PlanetVisibility })));
const ApophisFlyby = lazy(() => import('./components/ui/ApophisFlyby').then((module) => ({ default: module.ApophisFlyby })));
const StellarNeighborhood = lazy(() => import('./components/ui/StellarNeighborhood').then((module) => ({ default: module.StellarNeighborhood })));
const ObservedEarth = lazy(() => import('./components/ui/ObservedEarth').then((module) => ({ default: module.ObservedEarth })));
const LunarTerrainAtlas = lazy(() => import('./components/ui/LunarTerrainAtlas').then((module) => ({ default: module.LunarTerrainAtlas })));
const MarsHorizon = lazy(() => import('./components/ui/MarsHorizon').then((module) => ({ default: module.MarsHorizon })));
const JupiterTelescope = lazy(() => import('./components/ui/JupiterTelescope').then((module) => ({ default: module.JupiterTelescope })));
const LightTravel = lazy(() => import('./components/ui/LightTravel').then((module) => ({ default: module.LightTravel })));
const WorldComparison = lazy(() => import('./components/ui/WorldComparison').then((module) => ({ default: module.WorldComparison })));
const EclipseReplay = lazy(() => import('./components/ui/EclipseReplay').then((module) => ({ default: module.EclipseReplay })));
const AugmentedSky = lazy(() => import('./components/3d/AugmentedSky').then((module) => ({ default: module.AugmentedSky })));

const SolarSystemExperience = () => {
  const { viewMode, setViewMode, focusedBody, isLive, navigationRevision } = useTime();
  const [showFeatured, setShowFeatured] = useState(() => !parseSceneUrl(window.location.search));
  const [comparisonPair, setComparisonPair] = useState<readonly [string, string]>(['earth', 'jupiter']);
  const [compactPanel, setCompactPanel] = useState<CompactPanel>(null);
  const isPlanetStage = viewMode === 'solar-system' && focusedBody !== null;
  const featured = showFeatured && viewMode === 'solar-system' && focusedBody === null && compactPanel === null;
  const [eventExplorerOpen, setEventExplorerOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 981px)');
    const closePanels = () => setCompactPanel(null);
    media.addEventListener('change', closePanels);
    return () => media.removeEventListener('change', closePanels);
  }, []);

  const togglePanel = (panel: Exclude<CompactPanel, null>) => {
    setShowFeatured(false);
    const nextPanel = compactPanel === panel ? null : panel;
    if (nextPanel) setEventExplorerOpen(false);
    setCompactPanel(nextPanel);
  };

  const handleEventExplorerOpenChange = (isOpen: boolean) => {
    if (isOpen) { setCompactPanel(null); setShowFeatured(false); }
    setEventExplorerOpen(isOpen);
  };

  const openExperience = (mode: ViewMode) => {
    setCompactPanel(null);
    setShowFeatured(false);
    setEventExplorerOpen(false);
    setViewMode(mode);
  };

  let detail: { content: ReactNode; loading: string } | undefined;
  switch (viewMode) {
    case 'transit-explorer':
      detail = { content: <TransitExplorer />, loading: 'Loading TESS transit measurements…' };
      break;
    case 'solar-storm':
      detail = { content: <SolarStorm />, loading: 'Loading solar-storm replay…' };
      break;
    case 'mars-terrain':
      detail = { content: <MarsTerrainAtlas />, loading: 'Loading Martian relief…' };
      break;
    case 'moon-perspectives':
      detail = { content: <MoonPerspectives />, loading: 'Loading lunar perspectives…' };
      break;
    case 'planet-visibility':
      detail = { content: <PlanetVisibility />, loading: 'Loading the visibility calendar…' };
      break;
    case 'apophis-flyby':
      detail = { content: <ApophisFlyby />, loading: 'Loading Apophis’s flyby…' };
      break;
    case 'stellar-neighborhood':
      detail = { content: <StellarNeighborhood />, loading: 'Loading measured stars…' };
      break;
    case 'observed-earth':
      detail = { content: <ObservedEarth />, loading: 'Loading Earth observations…' };
      break;
    case 'lunar-terrain':
      detail = { content: <LunarTerrainAtlas />, loading: 'Loading the lunar atlas…' };
      break;
    case 'mars-horizon':
      detail = { content: <MarsHorizon />, loading: 'Loading the Martian sky…' };
      break;
    case 'jupiter-telescope':
      detail = { content: <JupiterTelescope />, loading: 'Loading Jupiter’s moons…' };
      break;
    case 'light-travel':
      detail = { content: <LightTravel />, loading: 'Loading light travel…' };
      break;
    case 'world-comparison':
      detail = { content: <WorldComparison initial={comparisonPair} />, loading: 'Loading world comparison…' };
      break;
    case 'eclipse-replay':
      detail = { content: <EclipseReplay />, loading: 'Loading eclipse replay…' };
      break;
  }

  if (detail) {
    return (
      <main className="app-shell experience-shell">
        <nav className="experience-toolbar" aria-label="Experience navigation">
          <ExperienceLibrary onChoose={openExperience} />
        </nav>
        <Suspense key={navigationRevision} fallback={<div className="augmented-loading" role="status">{detail.loading}</div>}>{detail.content}</Suspense>
      </main>
    );
  }

  return (
    <div className={`app-shell${viewMode === 'augmented-sky' ? ' is-augmented' : ''}${isPlanetStage ? ' is-planet-stage' : ''}${viewMode === 'observer-sky' ? ' is-sky-stage' : ''}`}>
      {featured && !eventExplorerOpen ? <main className="featured-stage"><FeaturedScenes onDismiss={() => setShowFeatured(false)} /></main> : (
        <main className="scene-stage" aria-label={viewMode === 'observer-sky' ? 'Observer sky' : viewMode === 'augmented-sky' ? 'Augmented sky' : 'Solar system model'}>
          <Suspense fallback={<div className="augmented-loading" role="status">Loading {viewMode === 'observer-sky' ? 'observer sky' : viewMode === 'augmented-sky' ? 'augmented sky' : 'orbit'}…</div>}>
            {viewMode === 'observer-sky' ? <ObserverSky /> : viewMode === 'augmented-sky' ? <AugmentedSky /> : <Scene />}
          </Suspense>
        </main>
      )}

      <header className="app-header">
        <div className="brand-lockup" aria-label="Solar System Explorer">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" role="presentation">
              <circle cx="20" cy="20" r="4" />
              <ellipse cx="20" cy="20" rx="16" ry="7" transform="rotate(-28 20 20)" />
              <circle className="brand-orbit-dot" cx="32" cy="13" r="2.2" />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>ORBITAL</strong>
            <span>Solar system observatory</span>
          </span>
        </div>

        {!featured && viewMode !== 'augmented-sky' && (
          <nav className="compact-panel-nav" aria-label="Open panels">
            <button type="button" aria-pressed={compactPanel === 'explore'} aria-controls="explore-panel" onClick={() => togglePanel('explore')}>
              <span aria-hidden="true">⌕</span> Explore
            </button>
            <button type="button" aria-pressed={compactPanel === 'details'} onClick={() => togglePanel('details')}>
              <span aria-hidden="true">◉</span> {focusedBody ? 'Details' : 'Guide'}
            </button>
          </nav>
        )}

        <div className="header-trailing">
          {!featured && <span className="model-status">
            {viewMode === 'augmented-sky' || isLive ? <><span className="status-dot" /> Live model</> : 'Simulation'}
          </span>}
          <ExperienceLibrary onChoose={openExperience} />
          <div className="view-switch" role="group" aria-label="View mode">
            <button type="button" aria-pressed={!featured && viewMode === 'solar-system'} onClick={() => { setShowFeatured(false); setViewMode('solar-system'); }}>
              <span aria-hidden="true">◌</span><span>Orbit</span>
            </button>
            <button type="button" aria-pressed={viewMode === 'observer-sky'} onClick={() => openExperience('observer-sky')}>
              <span aria-hidden="true">✳</span><span>Sky</span>
            </button>
            <button type="button" aria-pressed={viewMode === 'augmented-sky'} onClick={() => openExperience('augmented-sky')}>
              <span aria-hidden="true">⌖</span><span>AR</span>
            </button>
          </div>
        </div>
      </header>

      {!featured && viewMode !== 'augmented-sky' && (
        <>
          <Suspense fallback={null}>
            <FocusControls
              isOpen={compactPanel === 'explore'}
              onOpen={() => togglePanel('explore')}
              onClose={() => setCompactPanel(null)}
            />
          </Suspense>
          <Suspense fallback={null}>
            <InfoPanel
              onCompare={(first, second) => {
                setComparisonPair([first, second]);
                setCompactPanel(null);
                setViewMode('world-comparison');
              }}
              isOpen={compactPanel === 'details'}
              onClose={() => setCompactPanel(null)}
            />
          </Suspense>
          <Suspense fallback={null}>
            <TimeControls
              eventsOpen={eventExplorerOpen}
              onEventsOpenChange={handleEventExplorerOpenChange}
            />
          </Suspense>
        </>
      )}
    </div>
  );
};

function App() {
  return (
    <TimeProvider>
      <SceneUrlSync />
      <SolarSystemExperience />
    </TimeProvider>
  );
}

export default App;
