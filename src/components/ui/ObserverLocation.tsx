import { useState, type CSSProperties } from 'react';
import { useTime } from '../../hooks/useTime';

type DraftLocation = { latitude: string; longitude: string; timeZone: string };

const inputStyle: CSSProperties = {
  boxSizing: 'border-box',
  width: '100%',
  padding: '6px',
  border: '1px solid #555',
  borderRadius: '4px',
  background: '#222',
  color: 'white'
};

export const ObserverLocation = () => {
  const { observerLocation, setObserverLocation, viewMode, setViewMode } = useTime();
  const [draft, setDraft] = useState<DraftLocation>({
    latitude: observerLocation?.latitude.toString() ?? '',
    longitude: observerLocation?.longitude.toString() ?? '',
    timeZone: observerLocation?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC'
  });
  const [status, setStatus] = useState('');

  const applyLocation = () => {
    const latitude = draft.latitude.trim() === '' ? NaN : Number(draft.latitude);
    const longitude = draft.longitude.trim() === '' ? NaN : Number(draft.longitude);
    const timeZone = draft.timeZone.trim();
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      setStatus('Latitude must be between -90° and 90°.');
      return;
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      setStatus('Longitude must be between -180° and 180°.');
      return;
    }
    try {
      new Intl.DateTimeFormat(undefined, { timeZone });
    } catch {
      setStatus('Enter a valid IANA time zone, such as Europe/Amsterdam or UTC.');
      return;
    }
    const location = { latitude, longitude, timeZone };
    setDraft({ latitude: String(latitude), longitude: String(longitude), timeZone });
    setObserverLocation(location);
    setStatus('Observer location applied in memory for this session.');
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setStatus('This browser does not provide geolocation.');
      return;
    }
    setStatus('Waiting for browser location permission…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const location = {
          latitude: Number(coords.latitude.toFixed(5)),
          longitude: Number(coords.longitude.toFixed(5)),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
        };
        setDraft({ latitude: String(location.latitude), longitude: String(location.longitude), timeZone: location.timeZone });
        setObserverLocation(location);
        setStatus('Location received and held in memory for this session.');
      },
      (error) => setStatus(error.code === error.PERMISSION_DENIED
        ? 'Location permission was denied. You can enter coordinates manually.'
        : 'Could not determine location. You can enter coordinates manually.'),
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 }
    );
  };

  return (
    <details style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '8px' }}>
      <summary style={{ cursor: 'pointer', color: '#ddd', fontSize: '0.9em' }}>Observer sky and location</summary>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '8px' }}>
        <label style={{ color: '#bbb', fontSize: '0.8em' }}>
          Latitude
          <input aria-label="Observer latitude" type="number" min="-90" max="90" step="any" value={draft.latitude} onChange={(event) => setDraft({ ...draft, latitude: event.target.value })} style={inputStyle} />
        </label>
        <label style={{ color: '#bbb', fontSize: '0.8em' }}>
          Longitude
          <input aria-label="Observer longitude" type="number" min="-180" max="180" step="any" value={draft.longitude} onChange={(event) => setDraft({ ...draft, longitude: event.target.value })} style={inputStyle} />
        </label>
        <label style={{ gridColumn: '1 / -1', color: '#bbb', fontSize: '0.8em' }}>
          Time zone
          <input aria-label="Observer time zone" type="text" value={draft.timeZone} onChange={(event) => setDraft({ ...draft, timeZone: event.target.value })} placeholder="Europe/Amsterdam" style={inputStyle} />
        </label>
      </div>
      <div style={{ display: 'flex', gap: '6px', marginTop: '7px' }}>
        <button type="button" onClick={applyLocation} style={buttonStyle}>Apply coordinates</button>
        <button type="button" onClick={requestLocation} style={buttonStyle}>Use my location</button>
      </div>
      <div style={{ display: 'flex', gap: '6px', marginTop: '7px' }}>
        <button type="button" aria-pressed={viewMode === 'solar-system'} onClick={() => setViewMode('solar-system')} style={buttonStyle}>Heliocentric view</button>
        <button type="button" aria-pressed={viewMode === 'observer-sky'} onClick={() => setViewMode('observer-sky')} style={buttonStyle}>Observer sky</button>
      </div>
      {status && <div role="status" aria-live="polite" style={{ color: '#c8d9e8', fontSize: '0.75em', marginTop: '6px' }}>{status}</div>}
      <div style={{ color: '#999', fontSize: '0.72em', marginTop: '5px' }}>Coordinates stay in memory and are not added to scene links or saved by this app.</div>
    </details>
  );
};

const buttonStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  padding: '6px 4px',
  border: '1px solid rgba(255,255,255,0.2)',
  borderRadius: '4px',
  background: '#303c4a',
  color: 'white',
  cursor: 'pointer',
  fontSize: '0.72em'
};
