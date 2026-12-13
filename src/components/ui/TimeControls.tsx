import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { createShareableSceneUrl } from '../../utils/sceneUrl';
import { getAstronomicalEvents } from '../../utils/events';
import { ModelLegend } from './ModelLegend';
import { SaveSceneButton } from './SaveSceneButton';

const EventExplorer = lazy(() => import('./EventExplorer').then((module) => ({ default: module.EventExplorer })));

const DAY_MS = 86_400_000;
const WINDOW_DAYS = 365;
const utcDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
});

interface TimeControlsProps {
  eventsOpen: boolean;
  onEventsOpenChange: (isOpen: boolean) => void;
}

export const TimeControls = ({ eventsOpen, onEventsOpenChange }: TimeControlsProps) => {
  const {
    timeRef, viewMode, isLive, setLiveMode, isPlaying, setIsPlaying, speed, setSpeed, isTrueScale, setIsTrueScale,
    focusedBody, showLabels, showConstellations, showMissionTrajectories,
    setSimulationTime, observerLocation, linkedMoment, setViewMode
  } = useTime();
  const currentTime = useCurrentTime();
  const [shareUrl, setShareUrl] = useState('');
  const [shareStatus, setShareStatus] = useState('');
  const [timelineCenter, setTimelineCenter] = useState(() => timeRef.current.getTime());
  const rangeStart = timelineCenter - WINDOW_DAYS * DAY_MS;
  const rangeEnd = timelineCenter + WINDOW_DAYS * DAY_MS;

  const timelineEvents = useMemo(() => getAstronomicalEvents(new Date(timelineCenter), {
    rangeDays: WINDOW_DAYS,
    ...(observerLocation ? { observer: { latitude: observerLocation.latitude, longitude: observerLocation.longitude } } : {})
  }), [observerLocation, timelineCenter]);
  const eventMarkers = useMemo(() => timelineEvents.filter((event, index, events) =>
    event.kind !== 'moon-phase' && events.findIndex((candidate) => candidate.date.toDateString() === event.date.toDateString()) === index
  ), [timelineEvents]);

  useEffect(() => {
    if (!currentTime) return;
    const liveTimestamp = timeRef.current.getTime();
    if (liveTimestamp < rangeStart || liveTimestamp > rangeEnd) {
      setTimelineCenter(liveTimestamp);
    }
  }, [currentTime, rangeEnd, rangeStart, timeRef]);

  const updateDate = (date: Date) => {
    const timestamp = date.getTime();
    if (timestamp < rangeStart || timestamp > rangeEnd) setTimelineCenter(timestamp);
    setSimulationTime(date);
  };

  const handleDateChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!currentTime || !event.target.value) return;
    const isoTime = currentTime.toISOString().slice(11, 19);
    const date = new Date(`${event.target.value}T${isoTime}Z`);
    if (Number.isFinite(date.getTime())) updateDate(date);
  };

  const sceneLink = (freeze = false) => createShareableSceneUrl({
    isLive: !freeze && isLive,
    date: isLive ? new Date() : new Date(timeRef.current),
    speed,
    isPlaying: !freeze && isPlaying,
    focusedBody,
    isTrueScale,
    showLabels,
    showConstellations,
    showMissionTrajectories,
    viewMode: viewMode === 'observer-sky' ? 'observer-sky' : 'solar-system',
  }, window.location.href);

  const handleShareScene = async () => {
    const url = sceneLink();
    setShareUrl(url);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable');
      await navigator.clipboard.writeText(url);
      setShareStatus('Scene link copied');
    } catch {
      setShareStatus('Copy the scene link below');
    }
  };

  if (!currentTime) return null;
  const linkedPosition = linkedMoment && (linkedMoment.timestamp - rangeStart) / (rangeEnd - rangeStart);
  const clampedTime = Math.min(rangeEnd, Math.max(rangeStart, currentTime.getTime()));

  return (
    <section className="glass-panel timeline-dock" aria-label="Simulation timeline">
      <div className="timeline-primary-row">
        <button
          className={`play-button${isPlaying ? ' is-playing' : ''}`}
          type="button"
          disabled={isLive}
          onClick={() => setIsPlaying(!isPlaying)}
          aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
          aria-pressed={isPlaying}
        >
          <span aria-hidden="true">{isPlaying ? 'Ⅱ' : '▶'}</span>
        </button>
        <div className="timeline-date-block">
          <span className="eyebrow">{isLive ? 'Live date' : 'Simulation date'} · UTC</span>
          <time dateTime={currentTime.toISOString()}>{utcDate.format(currentTime)} · {currentTime.toISOString().slice(11, 19)}</time>
        </div>
        <label className="date-picker-wrap">
          <span className="sr-only">Choose simulation date</span>
          <input type="date" value={currentTime.toISOString().slice(0, 10)} onChange={handleDateChange} />
        </label>
        <button className="subtle-button today-button" type="button" disabled={isLive} onClick={() => updateDate(new Date())}>Today</button>
        <button
          className="subtle-button live-button"
          type="button"
          aria-label="Live mode"
          aria-pressed={isLive}
          onClick={() => setLiveMode(!isLive)}
        >Live</button>
        <button className={`subtle-button events-button${eventsOpen ? ' is-active' : ''}`} type="button" onClick={() => onEventsOpenChange(!eventsOpen)} aria-expanded={eventsOpen}>
          <span aria-hidden="true">✦</span> Events
        </button>
      </div>

      <div className="timeline-scrubber-row">
        <span className="timeline-edge-label">{new Date(rangeStart).getUTCFullYear()}</span>
        <div className="timeline-rail">
          <div className="timeline-event-ticks" aria-hidden="true">
            {linkedMoment && linkedPosition !== null && linkedPosition >= 0 && linkedPosition <= 1 && (
              <span className="timeline-linked-tick" title={linkedMoment.label} style={{ left: `${linkedPosition * 100}%` }} />
            )}
            {eventMarkers.map((event) => (
              <span key={event.id} title={event.title} style={{ left: `${((event.date.getTime() - rangeStart) / (rangeEnd - rangeStart)) * 100}%` }} />
            ))}
          </div>
          <input
            type="range"
            aria-label="Scrub simulation date"
            min={rangeStart}
            max={rangeEnd}
            step={60_000}
            value={clampedTime}
            onChange={(event) => setSimulationTime(new Date(Number(event.target.value)))}
          />
        </div>
        <span className="timeline-edge-label">{new Date(rangeEnd).getUTCFullYear()}</span>
      </div>

      {linkedMoment && <button className="subtle-button timeline-linked-moment" type="button" onClick={() => {
        setIsPlaying(false);
        setSimulationTime(new Date(linkedMoment.timestamp));
        setViewMode(linkedMoment.view);
      }}>
        <span aria-hidden="true">↗</span> {linkedMoment.label}<span className="sr-only"> · Reopen linked view</span>
      </button>}
      <div className="timeline-secondary-row">
        {isLive ? (
          <span className="live-clock-note">Real time · 1×</span>
        ) : (
          <label className="speed-control">
            <span>Speed</span>
            <input
              type="range"
              min="-365"
              max="365"
              step="1"
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              aria-label="Simulation speed"
            />
            <strong>{speed > 0 ? '+' : ''}{speed} <small>days/s</small></strong>
          </label>
        )}
        <details className="timeline-settings">
          <summary><span aria-hidden="true">⚙</span> View settings</summary>
          <div className="timeline-settings-popover">
            <label className="toggle-row compact-toggle">
              <input type="checkbox" checked={isTrueScale} onChange={(event) => setIsTrueScale(event.target.checked)} />
              <span><strong>Physical body radii</strong><small>Use the same AU scale for object size</small></span>
            </label>
            <ModelLegend isTrueScale={isTrueScale} />
          </div>
        </details>
        <button className="share-button" type="button" onClick={() => void handleShareScene()} aria-label="Copy shareable scene link">
          <span aria-hidden="true">↗</span><span>Share scene</span>
        </button>
        <SaveSceneButton link={() => sceneLink(true)} className="share-button" />
      </div>

      {shareStatus && <div className="share-feedback" role="status" aria-live="polite">{shareStatus}</div>}
      {shareUrl && <input className="share-url-field" type="url" aria-label="Shareable scene URL" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />}

      {eventsOpen && (
        <div className="event-popover">
          <Suspense fallback={<p role="status">Loading events…</p>}>
            <EventExplorer onClose={() => onEventsOpenChange(false)} />
          </Suspense>
        </div>
      )}
    </section>
  );
};
