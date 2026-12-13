import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { bodyCatalog, getCatalogBody, getCatalogBodyLabel, getCatalogKindLabel } from '../../data/bodyCatalog';
import type { CatalogBodyKind } from '../../data/bodyCatalog';
import { useTime } from '../../hooks/useTime';
import { StoryControls } from './StoryControls';
import { ObserverLocation } from './ObserverLocation';
import { orbitQualityOptions, type OrbitQuality } from '../../utils/orbitQuality';

const BODY_KINDS: CatalogBodyKind[] = ['star', 'planet', 'moon', 'dwarf-planet', 'comet', 'spacecraft'];
const FEATURED_BODY_IDS = ['sun', 'earth', 'moon', 'mars', 'jupiter'];

interface FocusControlsProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const FocusControls = ({ isOpen, onClose, onOpen }: FocusControlsProps) => {
  const {
    focusedBody,
    setViewMode,
    setFocusedBody,
    showConstellations,
    setShowConstellations,
    showLabels,
    showSunDirection,
    setShowSunDirection,
    setShowLabels,
    showMissionTrajectories,
    setShowMissionTrajectories,
    orbitQuality,
    setOrbitQuality,
    viewMode,
  } = useTime();
  const [searchQuery, setSearchQuery] = useState('');
  const wantsSearchFocus = useRef(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
  const searchResults = normalizedQuery
    ? bodyCatalog.filter((body) =>
      [body.name, getCatalogKindLabel(body.kind), body.parentName ?? '']
        .join(' ')
        .toLocaleLowerCase()
        .includes(normalizedQuery)
    ).slice(0, 8)
    : [];
  const selectedBody = focusedBody ? getCatalogBody(focusedBody) : undefined;

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      const target = event.target;
      const isEditing = target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !isEditing) {
        event.preventDefault();
        if (searchInputRef.current?.getClientRects().length) {
          searchInputRef.current.focus();
        } else {
          wantsSearchFocus.current = true;
          onOpen();
        }
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, [onOpen]);

  useEffect(() => {
    if (!isOpen || !wantsSearchFocus.current) return;
    wantsSearchFocus.current = false;
    searchInputRef.current?.focus();
  }, [isOpen]);

  const selectBody = (id: string | null) => {
    setFocusedBody(id);
    setSearchQuery('');
    if (id) onClose();
  };

  return (
    <aside id="explore-panel" className={`glass-panel explorer-panel${isOpen ? ' is-open' : ''}`} aria-label="Explore the solar system">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Navigate</span>
          <h2>Explore</h2>
        </div>
        <button className="icon-button panel-close" type="button" onClick={onClose} aria-label="Close explore panel">×</button>
      </div>

      <button type="button" className="subtle-button" onClick={() => { onClose(); setViewMode('light-travel'); }}>Light travel</button>

      <button type="button" className="subtle-button" onClick={() => { onClose(); setViewMode('stellar-neighborhood'); }}>Stellar neighborhood</button>

      <label className="search-field">
        <span className="sr-only">Search planets, moons, missions</span>
        <span className="search-glyph" aria-hidden="true">⌕</span>
        <input
          ref={searchInputRef}
          id="body-search"
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Find a planet, moon, mission…"
          autoComplete="off"
          aria-controls="body-search-results"
        />
        <kbd>/</kbd>
      </label>

      {normalizedQuery ? (
        <div className="search-results" id="body-search-results" aria-label="Search results">
          {searchResults.length === 0 ? (
            <div className="empty-search" role="status">No matching worlds. Try a body name or type.</div>
          ) : searchResults.map((body) => (
            <button
              className="search-result"
              key={body.id}
              type="button"
              aria-pressed={focusedBody === body.id}
              onClick={() => selectBody(body.id)}
            >
              <span className="result-orb" style={{ '--body-accent': body.color } as CSSProperties} />
              <span className="result-copy">
                <strong>{getCatalogBodyLabel(body)}</strong>
                <span>{getCatalogKindLabel(body.kind)}</span>
              </span>
              {focusedBody === body.id && <span className="result-current">In view</span>}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="section-caption">Popular destinations</div>
          <div className="destination-grid">
            {FEATURED_BODY_IDS.map((id) => {
              const body = getCatalogBody(id);
              if (!body) return null;
              return (
                <button
                  className={`destination-chip${focusedBody === id ? ' is-selected' : ''}`}
                  key={id}
                  type="button"
                  aria-pressed={focusedBody === id}
                  onClick={() => selectBody(id)}
                >
                  <span className="destination-orb" style={{ '--body-accent': body.color } as CSSProperties} />
                  {body.name}
                </button>
              );
            })}
          </div>
          {selectedBody && (
            <div className="current-target">
              <span>Current focus</span>
              <strong>{getCatalogBodyLabel(selectedBody)}</strong>
            </div>
          )}
        </>
      )}

      <details className="tool-disclosure">
        <summary><span className="summary-icon" aria-hidden="true">☷</span> Browse full catalog</summary>
        <label className="field-label" htmlFor="focus-target">Select a destination</label>
        <select
          id="focus-target"
          value={focusedBody || ''}
          onChange={(event) => selectBody(event.target.value || null)}
        >
          <option value="">Free camera</option>
          {BODY_KINDS.map((kind) => {
            const entries = bodyCatalog.filter((body) => body.kind === kind);
            if (entries.length === 0) return null;
            return (
              <optgroup key={kind} label={`${getCatalogKindLabel(kind)}s`}>
                {entries.map((body) => <option key={body.id} value={body.id}>{getCatalogBodyLabel(body)}</option>)}
              </optgroup>
            );
          })}
        </select>
      </details>

      <details className="tool-disclosure">
        <summary><span className="summary-icon" aria-hidden="true">◈</span> Layers &amp; tools</summary>
        <div className="layer-options">
          <label className="toggle-row" htmlFor="constellations">
            <input id="constellations" type="checkbox" checked={showConstellations} onChange={(event) => setShowConstellations(event.target.checked)} />
            <span><strong>Constellation backdrop</strong><small>Fixed star map around the Sun</small></span>
          </label>
          <label className="toggle-row" htmlFor="mission-trajectories">
            <input id="mission-trajectories" type="checkbox" checked={showMissionTrajectories} onChange={(event) => setShowMissionTrajectories(event.target.checked)} />
            <span><strong>Mission paths</strong><small>Spacecraft and comet samples</small></span>
          </label>
          <label className="toggle-row" htmlFor="labels">
            <input id="labels" type="checkbox" checked={showLabels} onChange={(event) => setShowLabels(event.target.checked)} />
            <span><strong>Object labels</strong><small>Label the selected body</small></span>
          </label>
          {viewMode === 'solar-system' && <label className="toggle-row">
            <input type="checkbox" checked={showSunDirection} onChange={(event) => setShowSunDirection(event.target.checked)} />
            <span><strong>Sun direction</strong><small>Draw an arrow from the selected planet toward the Sun</small></span>
          </label>}
          {viewMode === 'solar-system' && (
            <label className="field-label orbit-quality">Orbit visual quality
              <select value={orbitQuality} aria-describedby="orbit-quality-note" onChange={(event) => setOrbitQuality(event.target.value as OrbitQuality)}>
                {Object.entries(orbitQualityOptions).map(([id, option]) => <option key={id} value={id}>{option.label}</option>)}
              </select>
              <small id="orbit-quality-note">{orbitQualityOptions[orbitQuality].description}</small>
            </label>
          )}
        </div>
      </details>

      <ObserverLocation />
      <details className="tool-disclosure story-disclosure">
        <summary><span className="summary-icon" aria-hidden="true">✦</span> Guided journeys</summary>
        <StoryControls />
      </details>
    </aside>
  );
};
