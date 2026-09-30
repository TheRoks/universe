import { useState } from 'react';
import { useTime } from '../../hooks/useTime';

type DraftLocation = { latitude: string; longitude: string; timeZone: string };

export const ObserverLocation = () => {
  const { observerLocation, setObserverLocation } = useTime();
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
    <details className="tool-disclosure observer-disclosure">
      <summary><span className="summary-icon" aria-hidden="true">⌖</span> Observer location</summary>
      <div className="location-grid">
        <label>
          Latitude
          <input aria-label="Observer latitude" type="number" min="-90" max="90" step="any" value={draft.latitude} onChange={(event) => setDraft({ ...draft, latitude: event.target.value })} />
        </label>
        <label>
          Longitude
          <input aria-label="Observer longitude" type="number" min="-180" max="180" step="any" value={draft.longitude} onChange={(event) => setDraft({ ...draft, longitude: event.target.value })} />
        </label>
        <label className="location-timezone">
          Time zone
          <input aria-label="Observer time zone" type="text" value={draft.timeZone} onChange={(event) => setDraft({ ...draft, timeZone: event.target.value })} placeholder="Europe/Amsterdam" />
        </label>
      </div>
      <div className="location-actions">
        <button className="subtle-button" type="button" onClick={applyLocation}>Apply coordinates</button>
        <button className="subtle-button" type="button" onClick={requestLocation}>Use my location</button>
      </div>
      {status && <div className="location-status" role="status" aria-live="polite">{status}</div>}
      <p className="privacy-note">Coordinates stay in memory and are not added to scene links or saved by this app.</p>
    </details>
  );
};
