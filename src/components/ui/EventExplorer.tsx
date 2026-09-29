import { useMemo, useState } from 'react';
import { useCurrentTime, useTime } from '../../hooks/useTime';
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
  const { setSimulationTime, setIsPlaying, setFocusedBody, observerLocation } = useTime();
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
    <section aria-label="Astronomical event explorer" style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '10px',
      background: 'rgba(0, 0, 0, 0.4)',
      borderRadius: '6px',
      border: '1px solid rgba(255,255,255,0.12)',
      maxHeight: 'min(44vh, 380px)',
      overflowY: 'auto'
    }}>
      <div style={{ display: 'flex', gap: '6px' }}>
        <label style={{ flex: 1 }}>
          <span style={{ display: 'block', fontSize: '0.76em', color: '#bbb', marginBottom: '3px' }}>Search events</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="eclipse, Mars, full moon…"
            style={{ boxSizing: 'border-box', width: '100%', padding: '6px', background: '#171717', color: 'white', border: '1px solid #555', borderRadius: '4px' }}
          />
        </label>
        <button type="button" onClick={onClose} aria-label="Close event explorer" style={{ alignSelf: 'end', padding: '6px 9px', color: 'white', background: '#333', border: '1px solid #555', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
      </div>

      <div style={{ display: 'flex', gap: '6px' }}>
        <label style={{ flex: 1 }}>
          <span style={{ display: 'block', fontSize: '0.76em', color: '#bbb', marginBottom: '3px' }}>Time range</span>
          <select value={range} onChange={(event) => setRange(event.target.value as EventRange)} style={{ width: '100%', padding: '6px', background: '#222', color: 'white', border: '1px solid #555', borderRadius: '4px' }}>
            <option value="all">Past and upcoming</option>
            <option value="past">Past year</option>
            <option value="upcoming">Coming year</option>
          </select>
        </label>
        <label style={{ flex: 1 }}>
          <span style={{ display: 'block', fontSize: '0.76em', color: '#bbb', marginBottom: '3px' }}>Event type</span>
          <select value={kind} onChange={(event) => setKind(event.target.value as 'all' | AstronomicalEventKind)} style={{ width: '100%', padding: '6px', background: '#222', color: 'white', border: '1px solid #555', borderRadius: '4px' }}>
            {EVENT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
        </label>
      </div>

      <div aria-live="polite" style={{ color: '#bbb', fontSize: '0.75em' }}>
        {filteredEvents.length} events within one year before or after {formatUtc(referenceDate)}. Times are UTC.
      </div>

      {selectedEvent && (
        <div role="status" style={{ padding: '8px', borderLeft: '3px solid #7ecfff', background: 'rgba(20,80,110,0.35)' }}>
          <strong>{selectedEvent.title}</strong>
          <div style={{ fontSize: '0.8em', marginTop: '3px' }}>{formatUtc(selectedEvent.date)}</div>
          <div style={{ fontSize: '0.76em', color: '#ddd', marginTop: '5px' }}>{selectedEvent.description}</div>
        </div>
      )}

      <div role="list" aria-label="Matching astronomical events" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {filteredEvents.length === 0 ? <div role="status" style={{ padding: '8px', color: '#bbb' }}>No events match this search.</div> : filteredEvents.map((event) => (
          <div role="listitem" key={event.id}>
            <button
              type="button"
              onClick={() => selectEvent(event)}
              aria-pressed={selectedEvent?.id === event.id}
              style={{ display: 'flex', width: '100%', justifyContent: 'space-between', gap: '8px', textAlign: 'left', padding: '7px', color: 'white', background: selectedEvent?.id === event.id ? '#315f86' : 'rgba(51,102,204,0.35)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '4px', cursor: 'pointer' }}
            >
              <span>{event.title}</span>
              <time dateTime={event.date.toISOString()} style={{ flexShrink: 0, color: '#ddd', fontSize: '0.83em' }}>{formatUtc(event.date)}</time>
            </button>
          </div>
        ))}
      </div>

      <p style={{ margin: 0, color: '#bbb', fontSize: '0.72em' }}>
        Predictions use Astronomy Engine. Local solar-eclipse listings appear after you set observer coordinates and use only the in-memory location; global eclipse listings do not guarantee local visibility.
      </p>
    </section>
  );
};
