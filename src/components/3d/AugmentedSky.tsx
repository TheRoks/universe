import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import type { Quaternion } from 'three';
import { getObserverSkyPositions, observerSkyTargets, type ObserverSkyPosition } from '../../utils/observerSky';
import { useAugmentedSky } from '../../hooks/useAugmentedSky';
import {
  applyHeadingCorrection,
  createSkyProjector,
  getSkyDirection,
  type SkyDirection
} from '../../utils/augmentedProjection';
import type { BrightStarPosition } from '../../utils/brightStars';
import { useTime } from '../../hooks/useTime';

type BrightStarCatalog = typeof import('../../utils/brightStars');

interface SkyTarget {
  id: string;
  name: string;
  type: 'star' | 'planet' | 'moon' | 'sun';
  magnitude?: number;
  altitude: number;
  azimuth: number;
  direction: SkyDirection;
}

interface AugmentedCanvasProps {
  stars: BrightStarPosition[];
  planets: ObserverSkyPosition[];
  orientationRef: RefObject<Quaternion | null>;
  headingCorrection: number;
  magnitudeLimit: number;
  horizontalFieldOfView: number;
  selectedId: string | null;
  onSelect: (target: SkyTarget | null) => void;
}

const planetColors: Record<string, string> = {
  sun: '#ffc65c',
  moon: '#eef3ff',
  mercury: '#c4bdab',
  venus: '#ffe4ab',
  mars: '#ff8d6e',
  jupiter: '#ffc17b',
  saturn: '#f4d493',
  uranus: '#8fe5e8',
  neptune: '#8eaeff'
};

const asTarget = (position: ObserverSkyPosition): SkyTarget => ({
  id: position.id,
  name: position.name,
  type: position.id === 'sun' ? 'sun' : position.id === 'moon' ? 'moon' : 'planet',
  altitude: position.altitude,
  azimuth: position.azimuth,
  direction: getSkyDirection(position.azimuth, position.altitude)
});

const AugmentedCanvas = ({
  stars,
  planets,
  orientationRef,
  headingCorrection,
  magnitudeLimit,
  horizontalFieldOfView,
  selectedId,
  onSelect
}: AugmentedCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetPointsRef = useRef<Array<{ target: SkyTarget; x: number; y: number; radius: number }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context) return;

    let frame = 0;
    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * pixelRatio);
      const pixelHeight = Math.round(height * pixelRatio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);

      const sensorPose = orientationRef.current;
      if (!sensorPose || width <= 0 || height <= 0) {
        targetPointsRef.current = [];
        frame = window.requestAnimationFrame(draw);
        return;
      }

      const cameraPose = applyHeadingCorrection(sensorPose, headingCorrection);
      const project = createSkyProjector(cameraPose, width, height, horizontalFieldOfView);
      const hitTargets: Array<{ target: SkyTarget; x: number; y: number; radius: number }> = [];
      context.textBaseline = 'middle';
      context.lineWidth = 1;

      for (const star of stars) {
        if (star.altitude < 0 || star.magnitude > magnitudeLimit) continue;
        const point = project(star.direction);
        if (!point.visible) continue;

        const radius = Math.max(1, Math.min(3.4, 3.25 - star.magnitude * 0.35));
        context.beginPath();
        context.fillStyle = `rgba(231, 240, 255, ${Math.max(0.35, 1.05 - star.magnitude / 9)})`;
        context.shadowColor = '#bbd8ff';
        context.shadowBlur = radius > 2 ? 7 : 2;
        context.arc(point.x, point.y, radius, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;

        const target: SkyTarget = {
          id: star.id,
          name: star.name,
          type: 'star',
          magnitude: star.magnitude,
          altitude: star.altitude,
          azimuth: star.azimuth,
          direction: star.direction
        };
        hitTargets.push({ target, x: point.x, y: point.y, radius: Math.max(9, radius + 5) });

        if (star.name !== `HR ${star.hr}` && star.magnitude <= 1.8) {
          context.font = '600 12px system-ui, sans-serif';
          context.lineWidth = 3;
          context.strokeStyle = 'rgba(2, 8, 18, 0.9)';
          context.strokeText(star.name, point.x + 9, point.y - 9);
          context.fillStyle = '#f7f9ff';
          context.fillText(star.name, point.x + 9, point.y - 9);
        }
      }

      for (const position of planets) {
        if (position.altitude < 0) continue;
        const target = asTarget(position);
        const point = project(target.direction);
        if (!point.visible) continue;
        const radius = target.type === 'sun' || target.type === 'moon' ? 8 : 7;
        const selected = target.id === selectedId;
        context.beginPath();
        context.fillStyle = planetColors[target.id] ?? '#a9dcff';
        context.strokeStyle = '#ffffff';
        context.lineWidth = selected ? 3 : 1.5;
        context.shadowColor = context.fillStyle;
        context.shadowBlur = selected ? 18 : 12;
        context.arc(point.x, point.y, radius + (selected ? 2 : 0), 0, Math.PI * 2);
        context.fill();
        context.stroke();
        context.shadowBlur = 0;
        context.font = '700 14px system-ui, sans-serif';
        context.lineWidth = 4;
        context.strokeStyle = 'rgba(2, 8, 18, 0.95)';
        context.strokeText(position.name, point.x + 12, point.y - 12);
        context.fillStyle = '#ffffff';
        context.fillText(position.name, point.x + 12, point.y - 12);
        hitTargets.push({ target, x: point.x, y: point.y, radius: 17 });
      }

      targetPointsRef.current = hitTargets;
      frame = window.requestAnimationFrame(draw);
    };

    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, [headingCorrection, horizontalFieldOfView, magnitudeLimit, onSelect, orientationRef, planets, selectedId, stars]);

  const handlePointerDown = useCallback((event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    let closest: { target: SkyTarget; distance: number } | null = null;
    for (const point of targetPointsRef.current) {
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance <= point.radius && (!closest || distance < closest.distance)) {
        closest = { target: point.target, distance };
      }
    }
    onSelect(closest?.target ?? null);
  }, [onSelect]);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLCanvasElement>) => {
    if (!['ArrowRight', 'ArrowLeft', 'Enter', ' '].includes(event.key)) return;
    const points = targetPointsRef.current;
    if (points.length === 0) return;
    event.preventDefault();
    const selectedIndex = points.findIndex((point) => point.target.id === selectedId);
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    const nextIndex = selectedIndex < 0
      ? (step > 0 ? 0 : points.length - 1)
      : (selectedIndex + step + points.length) % points.length;
    onSelect(points[nextIndex].target);
  }, [onSelect, selectedId]);

  return <canvas ref={canvasRef} className="augmented-sky-canvas" role="region" aria-label="Interactive phone-aligned sky overlay. Tap a marker or focus here and use arrow keys to browse visible stars and planets." tabIndex={0} onPointerDown={handlePointerDown} onKeyDown={handleKeyDown} />;
};

export const AugmentedSky = () => {
  const augmented = useAugmentedSky();
  const { isActive, observerLocation } = augmented;
  const { viewMode, focusedBody } = useTime();
  const planned = observerSkyTargets.find(({ id }) => id === focusedBody);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [catalog, setCatalog] = useState<BrightStarCatalog | null>(null);
  const [catalogError, setCatalogError] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [magnitudeLimit, setMagnitudeLimit] = useState(8);
  const [horizontalFieldOfView, setHorizontalFieldOfView] = useState(60);
  const [selectedTarget, setSelectedTarget] = useState<SkyTarget | null | undefined>(undefined);
  const [alignmentMessage, setAlignmentMessage] = useState('');

  useEffect(() => {
    if (!isActive) return;
    let cancelled = false;
    void import('../../utils/brightStars')
      .then((module) => {
        if (!cancelled) setCatalog(module);
      })
      .catch(() => {
        if (!cancelled) setCatalogError('The star catalog could not be loaded.');
      });
    return () => { cancelled = true; };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [isActive]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.srcObject = augmented.cameraEnabled ? augmented.cameraStream : null;
    if (augmented.cameraEnabled && augmented.cameraStream) {
      void videoRef.current.play().catch(() => undefined);
    }
  }, [augmented.cameraEnabled, augmented.cameraStream]);

  const timeBucket = Math.floor(now.getTime() / 60_000);
  const starPositions = useMemo(() => catalog && observerLocation
    ? catalog.getBrightStarPositions(
      observerLocation.latitude,
      observerLocation.longitude,
      new Date(timeBucket * 60_000)
    )
    : [], [catalog, observerLocation, timeBucket]);
  const planetPositions = useMemo(() => observerLocation
    ? getObserverSkyPositions(
      observerLocation.latitude,
      observerLocation.longitude,
      new Date(timeBucket * 60_000)
    )
    : [], [observerLocation, timeBucket]);
  const liveTarget = planetPositions.find(({ id }) => id === planned?.id);
  const currentTarget = selectedTarget === undefined && liveTarget
    ? { ...liveTarget, type: 'planet' as const, magnitude: undefined }
    : selectedTarget;
  const aboveHorizonStarCount = useMemo(() => starPositions.filter((star) => star.altitude >= 0 && star.magnitude <= magnitudeLimit).length, [magnitudeLimit, starPositions]);

  const handleTargetSelect = useCallback((target: SkyTarget | null) => setSelectedTarget(target), []);
  const handleAlignToNorth = () => {
    setAlignmentMessage(augmented.alignToNorth()
      ? 'Heading aligned. Tap again after pointing the camera north to recalibrate.'
      : 'Hold the phone upright and point it toward the horizon before aligning.');
  };

  if (viewMode !== 'augmented-sky') return null;

  return (
    <div className="augmented-sky" role="region" aria-label="Augmented sky view">
      <video ref={videoRef} className="augmented-sky-video" autoPlay muted playsInline aria-hidden="true" />
      <div className={`augmented-sky-background${augmented.cameraEnabled && augmented.cameraStream ? ' has-camera' : ''}`} aria-hidden="true" />

      {isActive && (
        <AugmentedCanvas
          stars={starPositions}
          planets={planetPositions}
          orientationRef={augmented.orientationRef}
          headingCorrection={augmented.headingCorrection}
          magnitudeLimit={magnitudeLimit}
          horizontalFieldOfView={horizontalFieldOfView}
          selectedId={currentTarget?.id ?? null}
          onSelect={handleTargetSelect}
        />
      )}

      {!isActive ? (
        <section className="augmented-start-card">
          <div className="eyebrow">Live phone-aligned sky</div>
          <h1>Point your phone at the sky</h1>
          {planned && <p>Selected target · <strong>{planned.name}</strong>. Positions use the live sky.</p>}
          <p>Augmented view uses your camera, current location, and compass/motion sensors to place stars and solar-system objects in the direction you point.</p>
          <ul>
            <li>Every valid Bright Star Catalogue entry, filtered by apparent magnitude.</li>
            <li>The Sun, Moon, and eight planets, calculated for right now.</li>
            <li>Camera frames and location remain on this device for this session.</li>
          </ul>
          <p className="augmented-catalog-source">Star data: <a href="https://vizier.cds.unistra.fr/viz-bin/VizieR?-source=V%2F50%2Fcatalog" target="_blank" rel="noreferrer">Bright Star Catalogue V/50 from CDS/VizieR</a>.</p>
          <button className="augmented-primary-button" type="button" onClick={() => void augmented.start()} disabled={augmented.isStarting}>
            {augmented.isStarting ? 'Requesting access…' : 'Start augmented sky'}
          </button>
          <p className="augmented-permission-note">Start will ask for sensor, location, and camera access. A camera-free sky-map background is available if camera access is denied.</p>
          {augmented.startError && <div className="augmented-error" role="status">{augmented.startError}</div>}
        </section>
      ) : (
        <>
          <section className="augmented-status-card" aria-live="polite">
            <div className="augmented-status-row">
              <span className={`augmented-status-dot${augmented.orientationReceived ? ' is-ready' : ''}`} />
              <strong>{augmented.orientationReceived ? (augmented.orientationAbsolute ? 'Absolute phone direction active' : 'Relative direction; align to north') : 'Waiting for phone sensors'}</strong>
              <time>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time>
            </div>
            {augmented.orientationReceived && !augmented.orientationAbsolute && (
              <p>Point the back camera toward geographic north and keep the phone upright, then align the view.</p>
            )}
            {augmented.startError && <p className="augmented-error" role="status">{augmented.startError}</p>}
            {augmented.cameraError && <p className="augmented-camera-note" role="status">{augmented.cameraError}</p>}
            {alignmentMessage && <p className="augmented-camera-note" role="status">{alignmentMessage}</p>}
            {!augmented.orientationAbsolute && augmented.orientationReceived && (
              <button className="augmented-control-button" type="button" onClick={handleAlignToNorth}>Align to north</button>
            )}
            {augmented.orientationAbsolute && <button className="augmented-link-button" type="button" onClick={handleAlignToNorth}>Align to geographic north</button>}
          </section>

          <section className="augmented-control-card" aria-label="Augmented sky controls">
            <div className="augmented-control-actions">
              <button className="augmented-control-button" type="button" onClick={() => void augmented.toggleCamera()}>
                {augmented.cameraEnabled ? 'Camera off' : 'Camera on'}
              </button>
              <button className="augmented-stop-button" type="button" onClick={augmented.stop}>Stop AR</button>
            </div>
            <label className="augmented-range-label">
              <span>Star brightness limit <strong>{magnitudeLimit.toFixed(1)}</strong></span>
              <input type="range" min="-1.5" max="8" step="0.1" value={magnitudeLimit} onChange={(event) => setMagnitudeLimit(Number(event.target.value))} />
            </label>
            <label className="augmented-range-label">
              <span>Camera field of view <strong>{horizontalFieldOfView}°</strong></span>
              <input type="range" min="40" max="100" step="1" value={horizontalFieldOfView} onChange={(event) => setHorizontalFieldOfView(Number(event.target.value))} />
            </label>
            <div className="augmented-count-row">
              {catalog ? `${aboveHorizonStarCount.toLocaleString()} catalog stars within this brightness limit and above the horizon` : catalogError || 'Loading star catalog…'}
            </div>
          </section>

          {currentTarget && (
            <section className="augmented-target-card" aria-live="polite">
              <button className="augmented-target-close" type="button" onClick={() => setSelectedTarget(null)} aria-label="Close selected object details">×</button>
              <span className="eyebrow">{currentTarget.type === 'star' ? `Bright Star Catalogue · HR ${currentTarget.id.slice(3)}` : 'Solar-system object'}</span>
              <strong>{currentTarget.name}</strong>
              {currentTarget.magnitude !== undefined && <span>Visual magnitude {currentTarget.magnitude.toFixed(2)}</span>}
              <span>Altitude {currentTarget.altitude.toFixed(1)}° · Azimuth {currentTarget.azimuth.toFixed(1)}°</span>
            </section>
          )}

          <p className="augmented-footnote">Bright Star Catalogue V/50 · modeled positions only. Daylight, clouds, light pollution, and blocked horizons are not detected.</p>
        </>
      )}
    </div>
  );
};
