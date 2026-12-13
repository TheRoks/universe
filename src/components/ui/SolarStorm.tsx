import { useState } from 'react';
import { useCurrentTime } from '../../hooks/useTime';
import { recentKpUrl, readRecentKp, stormEnd, stormEvents, stormKp, stormSources, stormStart } from '../../data/solarStorm';
import { ShareExperience } from './ShareExperience';

const utc = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
const clock = (time: number) => utc.format(time) + ' UTC';
const x = (time: number) => 38 + (time - stormStart) / (stormEnd - stormStart) * 802;
const y = (kp: number) => 146 - kp * 13;
const auroraImage = 'https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/imagerecords/152000/152815/auroraborealis_vir_20240511_lrg.jpg?fit=clip&w=1100';
const solarImage = 'https://svs.gsfc.nasa.gov/vis/a010000/a014500/a014588/May8-2024_Flares_SDO131_Center.00438_print.jpg';

const ArchiveImage = ({ src, alt, label, credit, source }: { src: string; alt: string; label: string; credit: string; source: string }) => {
  const [unavailable, setUnavailable] = useState(false);
  return <figure className="storm-image">
    {unavailable ? <p className="notice-card">Archive preview unavailable. Open the source below to see the image.</p>
      : <img src={src} alt={alt} loading="lazy" onError={() => setUnavailable(true)} />}
    <figcaption><a href={source} target="_blank" rel="noreferrer">{label} ↗</a><small>{credit}</small></figcaption>
  </figure>;
};

const RecentConditions = () => {
  const [latest, setLatest] = useState<ReturnType<typeof readRecentKp>>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const load = async () => {
    setStatus('loading');
    try {
      const response = await fetch(recentKpUrl, { signal: AbortSignal.timeout(10_000) });
      if (!response.ok) throw new Error('NOAA feed unavailable');
      const reading = readRecentKp(await response.json());
      if (!reading) throw new Error('No reading');
      setLatest(reading);
      setStatus('idle');
    } catch { setStatus('error'); }
  };
  return <section className="storm-recent" aria-labelledby="storm-recent-title">
    <h2 id="storm-recent-title">Recent geomagnetic activity</h2>
    <button type="button" className="subtle-button" disabled={status === 'loading'} onClick={() => void load()}>{status === 'loading' ? 'Loading NOAA estimate…' : latest ? 'Refresh NOAA estimate' : 'Load NOAA estimate'}</button>
    <div role="status">{status === 'error' && 'The NOAA feed could not be loaded.'}{latest && <p>Estimated Kp <strong>{latest.value.toFixed(2)}</strong> · {clock(latest.time)}</p>}</div>
    <p className="source-note"><a href={stormSources.recent} target="_blank" rel="noreferrer">NOAA estimated Kp ↗</a> · <a href={stormSources.forecast} target="_blank" rel="noreferrer">NOAA aurora forecast ↗</a></p>
  </section>;
};

export const SolarStorm = () => {
  const date = useCurrentTime();
  return date ? <StormReplay initial={date.getTime()} /> : null;
};

const StormReplay = ({ initial }: { initial: number }) => {
  const [time, setTime] = useState(initial >= stormStart && initial <= stormEnd ? initial : stormEvents[0].time);
  const active = stormEvents.filter((event) => time >= event.time).at(-1);
  const kp = stormKp.find((reading) => time >= reading.start && time < reading.end);
  return <section className="eclipse-replay solar-storm" aria-labelledby="solar-storm-title">
    <header className="replay-header"><div><p className="eyebrow">8–11 May 2024</p><h1 id="solar-storm-title">From solar flare to aurora</h1></div></header>
    <div className="storm-events" role="group" aria-label="Storm milestones">
      {stormEvents.map((event) => <button key={event.id} className="subtle-button" type="button" aria-pressed={active?.id === event.id} onClick={() => setTime(event.time)}>
        <small>{clock(event.time)}</small><strong>{event.name}</strong><span>{event.place}</span>
      </button>)}
    </div>
    {active && <p className="storm-caption">{active.summary} <a href={stormSources[active.source]} target="_blank" rel="noreferrer">Observation source ↗</a>{active.id === 'wind' && <> · <a href={stormSources.wind} target="_blank" rel="noreferrer">Solar-wind measurements ↗</a></>}</p>}
    <figure className="storm-chart">
      <svg viewBox="0 0 870 185" role="img" aria-label="Definitive three-hour planetary Kp from May 10 to May 11, with the storm observation timeline">
        {[0, 3, 6, 9].map((value) => <g key={value}><line x1="38" x2="840" y1={y(value)} y2={y(value)} stroke="#34435d" /><text x="28" y={y(value) + 4} textAnchor="end">{value}</text></g>)}
        <text x="39" y="17">Kp</text>
        {stormKp.map((reading) => <rect key={reading.start} x={x(reading.start) + 2} y={y(reading.value)} width={x(reading.end) - x(reading.start) - 4} height={reading.value * 13} fill={reading.value >= 9 ? '#f0bc80' : '#63bfc7'} opacity={kp === reading ? 1 : 0.63} />)}
        {stormEvents.map((event) => <circle key={event.id} cx={x(event.time)} cy="154" r="3" fill="#ffdeab" />)}
        {[8, 9, 10, 11].map((day) => <text key={day} x={x(Date.UTC(2024, 4, day)) + 4} y="177">{day} May</text>)}
        <line x1={x(time)} x2={x(time)} y1="23" y2="157" stroke="#fff2bd" strokeWidth="1.5" />
      </svg>
      <figcaption>
        <label className="field-label" htmlFor="storm-time">Replay time <time dateTime={new Date(time).toISOString()}>{clock(time)}</time></label>
        <input id="storm-time" type="range" min={stormStart} max={stormEnd} step={60_000} value={time} aria-valuetext={clock(time)} onChange={(event) => setTime(Number(event.target.value))} />
        <p className="source-note">{kp ? `Definitive Kp ${kp.value.toFixed(2)} for the interval beginning ${clock(kp.start)}.` : 'The chart includes archived Kp readings for 10–11 May.'} <a href={stormSources.kp} target="_blank" rel="noreferrer">GFZ Kp archive (CC BY 4.0) ↗</a></p>
      </figcaption>
    </figure>
    <div className="storm-plates">
      <ArchiveImage src={solarImage} alt="Solar Dynamics Observatory extreme ultraviolet view of flaring regions on the Sun" label="Solar Dynamics Observatory · 8 May" credit="NASA/SDO · AIA 131 Å" source={stormSources.solar} />
      <ArchiveImage src={auroraImage} alt="Satellite map showing the aurora as a bright band over the northern United States" label="Suomi NPP VIIRS · 11 May, 08:20 UTC" credit="NASA Earth Observatory / Wanmei Liang · Day/night band" source={stormSources.aurora} />
    </div>
    <RecentConditions />
    <ShareExperience timestamp={time} />
  </section>;
};
