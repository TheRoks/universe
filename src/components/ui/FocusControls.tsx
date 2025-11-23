import { useTime } from '../../hooks/useTime';
import { planets } from '../../data/bodies';
import { useState, useEffect } from 'react';

export const FocusControls = () => {
  const { focusedBody, setFocusedBody, showConstellations, setShowConstellations, showLabels, setShowLabels, isTouring, setIsTouring } = useTime();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setIsExpanded(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!isExpanded) {
    return (
      <button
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
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
        <div style={{ fontSize: '0.9em', color: '#aaa' }}>Focus Target</div>
        {isMobile && (
          <button
            onClick={() => setIsExpanded(false)}
            style={{ background: 'none', border: 'none', color: '#aaa', fontSize: '1.2em', padding: '0 5px', cursor: 'pointer' }}
          >✕</button>
        )}
      </div>
      <select
        value={focusedBody || ''}
        onChange={(e) => setFocusedBody(e.target.value || null)}
        style={{
          background: '#333',
          color: 'white',
          border: '1px solid #555',
          padding: isMobile ? '4px' : '5px',
          borderRadius: '4px',
          width: isMobile ? '130px' : '150px',
          marginBottom: '10px',
          fontSize: isMobile ? '0.85em' : '1em'
        }}
      >
        <option value="">Free Camera</option>
        <option value="sun">Sun</option>
        {planets.map((planet) => (
          <option key={planet.id} value={planet.id}>
            {planet.name}
          </option>
        ))}
      </select>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="checkbox"
            id="constellations"
            checked={showConstellations}
            onChange={(e) => setShowConstellations(e.target.checked)}
          />
          <label htmlFor="constellations" style={{ fontSize: '0.9em', cursor: 'pointer' }}>
            Planetarium Mode
          </label>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="checkbox"
            id="labels"
            checked={showLabels}
            onChange={(e) => setShowLabels(e.target.checked)}
          />
          <label htmlFor="labels" style={{ fontSize: '0.9em', cursor: 'pointer' }}>
            Show Labels
          </label>
        </div>
      </div>

      <button
        onClick={() => setIsTouring(!isTouring)}
        style={{
          marginTop: '10px',
          width: '100%',
          padding: '8px',
          background: isTouring ? '#d32f2f' : '#1976d2',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '0.9em',
          fontWeight: 'bold'
        }}
      >
        {isTouring ? 'Stop Tour' : 'Start Tour'}
      </button>
    </div>
  );
};
