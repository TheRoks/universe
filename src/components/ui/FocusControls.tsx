import { useEffect, useState } from 'react';
import { bodyCatalog, getCatalogBodyLabel, getCatalogKindLabel } from '../../data/bodyCatalog';
import type { CatalogBodyKind } from '../../data/bodyCatalog';
import { useTime } from '../../hooks/useTime';
import { StoryControls } from './StoryControls';
import { ObserverLocation } from './ObserverLocation';

const BODY_KINDS: CatalogBodyKind[] = ['star', 'planet', 'moon', 'dwarf-planet', 'comet', 'spacecraft'];

export const FocusControls = () => {
  const {
    focusedBody,
    setFocusedBody,
    showConstellations,
    setShowConstellations,
    showLabels,
    setShowLabels,
    showMissionTrajectories,
    setShowMissionTrajectories
  } = useTime();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isExpanded, setIsExpanded] = useState(!isMobile);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setIsExpanded(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
  const searchResults = normalizedQuery
    ? bodyCatalog.filter((body) =>
      [body.name, getCatalogKindLabel(body.kind), body.parentName ?? '']
        .join(' ')
        .toLocaleLowerCase()
        .includes(normalizedQuery)
    ).slice(0, 8)
    : [];

  const selectBody = (id: string) => {
    setFocusedBody(id);
    setSearchQuery('');
  };

  if (!isExpanded) {
    return (
      <button
        type="button"
        className="mobile-hit-target"
        aria-label="Open focus controls"
        aria-expanded={false}
        onClick={() => setIsExpanded(true)}
        style={{
          position: 'absolute',
          top: 10,
          left: 10,
          padding: '8px 12px',
          background: 'rgba(0,0,0,0.7)',
          color: 'white',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: '20px',
          backdropFilter: 'blur(5px)',
          zIndex: 1000,
          cursor: 'pointer',
          fontSize: '0.9em'
        }}
      >
        🔍 Focus
      </button>
    );
  }

  return (
    <div style={{
      position: 'absolute',
      top: isMobile ? '10px' : '20px',
      left: isMobile ? '10px' : '20px',
      background: 'rgba(0, 0, 0, 0.7)',
      padding: isMobile ? '8px' : '10px',
      borderRadius: '8px',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      zIndex: 1000,
      fontSize: isMobile ? '0.9em' : '1em',
      minWidth: isMobile ? '190px' : '220px',
      maxHeight: isMobile ? 'calc(100dvh - 20px)' : undefined,
      overflowY: isMobile ? 'auto' : undefined
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ fontSize: '0.9em', color: '#aaa' }}>Explore bodies</div>
        {isMobile && (
          <button
            type="button"
            className="mobile-hit-target"
            aria-label="Collapse focus controls"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(false)}
            style={{ background: 'none', border: 'none', color: '#aaa', fontSize: '1.2em', padding: '0 5px', cursor: 'pointer' }}
          >✕</button>
        )}
      </div>

      <label htmlFor="body-search" style={{ display: 'block', fontSize: '0.8em', color: '#ccc', marginBottom: '4px' }}>
        Search by name or type
      </label>
      <input
        className="mobile-hit-target"
        id="body-search"
        type="search"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder="Earth, moon, dwarf planet…"
        autoComplete="off"
        style={{
          boxSizing: 'border-box',
          width: '100%',
          padding: '7px',
          marginBottom: '6px',
          border: '1px solid #555',
          borderRadius: '4px',
          background: '#222',
          color: 'white'
        }}
      />

      {normalizedQuery && (
        <div aria-label="Search results" style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '3px',
          maxHeight: '180px',
          overflowY: 'auto',
          marginBottom: '8px'
        }}>
          {searchResults.length === 0 ? (
            <div role="status" style={{ color: '#bbb', padding: '6px' }}>No matching bodies</div>
          ) : searchResults.map((body) => (
            <button
              className="mobile-hit-target"
              key={body.id}
              type="button"
              aria-pressed={focusedBody === body.id}
              onClick={() => selectBody(body.id)}
              style={{
                textAlign: 'left',
                padding: '6px',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '4px',
                background: focusedBody === body.id ? '#315f86' : 'rgba(255,255,255,0.08)',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              {getCatalogBodyLabel(body)}
              <span style={{ color: '#bbb', fontSize: '0.8em' }}> · {getCatalogKindLabel(body.kind)}</span>
            </button>
          ))}
        </div>
      )}

      <label htmlFor="focus-target" style={{ display: 'block', fontSize: '0.8em', color: '#ccc', marginBottom: '4px' }}>
        Focus target
      </label>
      <select
        className="mobile-hit-target"
        id="focus-target"
        aria-label="Focus target"
        value={focusedBody || ''}
        onChange={(event) => setFocusedBody(event.target.value || null)}
        style={{
          boxSizing: 'border-box',
          background: '#333',
          color: 'white',
          border: '1px solid #555',
          padding: isMobile ? '5px' : '6px',
          borderRadius: '4px',
          width: '100%',
          marginBottom: '10px',
          fontSize: isMobile ? '0.85em' : '1em'
        }}
      >
        <option value="">Free Camera</option>
        {BODY_KINDS.map((kind) => {
          const entries = bodyCatalog.filter((body) => body.kind === kind);
          if (entries.length === 0) return null;
          return (
            <optgroup key={kind} label={getCatalogKindLabel(kind) + 's'}>
              {entries.map((body) => (
                <option key={body.id} value={body.id}>{getCatalogBodyLabel(body)}</option>
              ))}
            </optgroup>
          );
        })}
      </select>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="checkbox"
            id="constellations"
            checked={showConstellations}
            onChange={(event) => setShowConstellations(event.target.checked)}
          />
          <label className="mobile-hit-target" htmlFor="constellations" style={{ display: 'flex', alignItems: 'center', fontSize: '0.9em', cursor: 'pointer' }}>
            Heliocentric constellation backdrop
          </label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="checkbox"
            id="mission-trajectories"
            checked={showMissionTrajectories}
            onChange={(event) => setShowMissionTrajectories(event.target.checked)}
          />
          <label className="mobile-hit-target" htmlFor="mission-trajectories" style={{ display: 'flex', alignItems: 'center', fontSize: '0.9em', cursor: 'pointer' }}>
            Show spacecraft and comet paths
          </label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="checkbox"
            id="labels"
            checked={showLabels}
            onChange={(event) => setShowLabels(event.target.checked)}
          />
          <label className="mobile-hit-target" htmlFor="labels" style={{ display: 'flex', alignItems: 'center', fontSize: '0.9em', cursor: 'pointer' }}>
            Show Focused Label
          </label>
        </div>
      </div>

      <ObserverLocation />
      <StoryControls />
    </div>
  );
};
