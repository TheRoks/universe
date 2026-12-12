import { useMemo, useState } from 'react';
import { useCurrentTime, useTime } from '../../hooks/useTime';
import { getGlobalReplayEclipse } from '../../utils/eclipseReplay';
import { getAstronomicalEvents, type AstronomicalEvent, type AstronomicalEventKind } from '../../utils/events';

type EventRange = 'all' | 'past' | 'upcoming';

const EVENT_TYPES: { value: 'all' | AstronomicalEventKind; label: string }[] = [
  { value: 'all', label: 'All event types' },
  { value: 'moon-phase', label: 'Moon phases' },
  { value: 'lunar-eclipse', label: 'Lunar eclipses' },
  { value: 'solar-eclipse', label: 'Solar eclipses' },
  { value: 'local-solar-eclipse', label: 'Local solar eclipses' },
  { value: 'transit', label: 'Mercury / Venus transits' },
  { value: 'planet-alignment', label: 'Conjunctions / oppositions' },
  { value: 'season', label: 'Equinoxes / solstices' }
];

const formatUtc = (date: Date) => new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC'
}).format(date) + ' UTC';

export const EventExplorer = ({ onClose }: { onClose: () => void }) => {
  const currentTime = useCurrentTime();
  const { setSimulationTime, setIsPlaying, setFocusedBody, observerLocation, setViewMode } = useTime();
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<EventRange>('all');
  const [kind, setKind] = useState<'all' | AstronomicalEventKind>('all');
  const [selectedEvent, setSelectedEvent] = useState<AstronomicalEvent | null>(null);

  const referenceDay = currentTime
    ? `${currentTime.getUTCFullYear()}-${String(currentTime.getUTCMonth() + 1).padStart(2, '0')}-${String(currentTime.getUTCDate()).padStart(2, '0')}`
    : new Date().toISOString().slice(0, 10);
  const referenceDate = useMemo(() => new Date(`${referenceDay}T00:00:00Z`), [referenceDay]);
  const events = useMemo(() => getAstronomicalEvents(referenceDate, observerLocation ? {
    observer: { latitude: observerLocation.latitude, longitude: observerLocation.longitude }
  } : {}), [referenceDate, observerLocation]);
  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return events.filter((event) => {
      const isPast = event.date.getTime() < referenceDate.getTime();
      return (range === 'all' || (range === 'past' ? isPast : !isPast)) &&
        (kind === 'all' || event.kind === kind) &&
        (!normalizedQuery || event.searchText.includes(normalizedQuery));
    }).slice(0, 160);
  }, [events, kind, query, range, referenceDate]);

  const selectEvent = (event: AstronomicalEvent) => {
    setSelectedEvent(event);
    setSimulationTime(event.date);
    setIsPlaying(false);
    if (event.focusBody) setFocusedBody(event.focusBody);
  };

  return (
    <section className="event-explorer" aria-label="Astronomical event explorer">
      <div className="event-search-row">
        <label className="event-search-field">
          <span className="field-label">Search events</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="eclipse, Mars, full moon…"
          />
        </label>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close event explorer">×</button>
      </div>

      <button className="subtle-button event-feature" type="button" onClick={() => {
        setIsPlaying(false);
        setSimulationTime(getGlobalReplayEclipse().peak.date);
        setFocusedBody('earth');
        setViewMode('eclipse-replay');
        onClose();
      }}>
        <strong>Replay the 2027 total solar eclipse</strong>
        <span>Follow the lunar shadow and see it from the ground.</span>
      </button>

      <div className="event-filters">
        <label>
          <span className="field-label">Time range</span>
          <select value={range} onChange={(event) => setRange(event.target.value as EventRange)}>
            <option value="all">Past and upcoming</option>
            <option value="past">Past year</option>
            <option value="upcoming">Coming year</option>
          </select>
        </label>
        <label>
          <span className="field-label">Event type</span>
          <select value={kind} onChange={(event) => setKind(event.target.value as 'all' | AstronomicalEventKind)}>
            {EVENT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
        </label>
      </div>

      <div className="event-count" aria-live="polite">
        {filteredEvents.length} events within one year before or after {formatUtc(referenceDate)}. Times are UTC.
      </div>

      {selectedEvent && (
        <div className="selected-event" role="status">
          <strong>{selectedEvent.title}</strong>
          <time dateTime={selectedEvent.date.toISOString()}>{formatUtc(selectedEvent.date)}</time>
          <div>{selectedEvent.description}</div>
        </div>
      )}

      <div className="event-list" role="list" aria-label="Matching astronomical events">
        {filteredEvents.length === 0 ? <div className="empty-search" role="status">No events match this search.</div> : filteredEvents.map((event) => (
          <div role="listitem" key={event.id}>
            <button
              type="button"
              onClick={() => selectEvent(event)}
              aria-pressed={selectedEvent?.id === event.id}
            >
              <span className="event-mark" aria-hidden="true">✦</span>
              <span className="event-title">{event.title}</span>
              <time dateTime={event.date.toISOString()}>{formatUtc(event.date)}</time>
            </button>
          </div>
        ))}
      </div>

      <p className="event-disclaimer">
        Predictions use Astronomy Engine. Local solar-eclipse listings appear after you set observer coordinates and use only the in-memory location; global eclipse listings do not guarantee local visibility.
      </p>
    </section>
  );
};
