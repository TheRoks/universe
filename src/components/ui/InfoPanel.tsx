import { useTime } from '../../hooks/useTime';
import { planets, dwarfPlanets } from '../../data/bodies';
import { useState, useEffect } from 'react';

export const InfoPanel = () => {
  const { focusedBody } = useTime();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isTablet, setIsTablet] = useState(window.innerWidth >= 768 && window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Find the focused body data
  const bodyData = focusedBody
    ? planets.find(p => p.id === focusedBody) || dwarfPlanets.find(d => d.id === focusedBody)
    : null;

  // Responsive styles
  const getResponsiveStyles = () => {
    if (isMobile) {
      return {
        top: 10,
        right: 10,
        left: 10,
        maxWidth: 'calc(100% - 20px)',
        padding: '12px',
        fontSize: '0.85em'
      };
    }
    if (isTablet) {
      return {
        top: 15,
        right: 15,
        maxWidth: '280px',
        padding: '16px',
        fontSize: '0.9em'
      };
    }
    return {
      top: 20,
      right: 20,
      maxWidth: '350px',
      padding: '24px',
      fontSize: '1em'
    };
  };

  const responsiveStyles = getResponsiveStyles();

  // If no body is focused, show the welcome panel
  if (!bodyData) {
    return (
      <div style={{
        position: 'absolute',
        ...responsiveStyles,
        color: 'white',
        background: 'rgba(0,0,0,0.7)',
        borderRadius: isMobile ? '8px' : '12px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '1.2em' : '1.5em', background: 'linear-gradient(45deg, #ff00cc, #3333ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Solar System 3D
        </h1>
        <p style={{ margin: '0 0 10px 0', fontSize: isMobile ? '0.8em' : '0.9em', color: '#ccc' }}>
          A realistic visualization of planetary orbits using <strong>astronomy-engine</strong>.
        </p>
        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: isMobile ? '0.75em' : '0.85em', color: '#aaa' }}>
          <li><strong>Click</strong> on any planet to see details</li>
          <li><strong>Drag</strong> to rotate view</li>
          <li><strong>Scroll</strong> to zoom</li>
        </ul>
      </div>
    );
  }

  // Show detailed body information
  return (
    <div style={{
      position: 'absolute',
      ...responsiveStyles,
      color: 'white',
      background: 'rgba(0,0,0,0.8)',
      borderRadius: isMobile ? '12px' : '16px',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.2)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
    }}>
      <h2 style={{
        margin: '0 0 16px 0',
        fontSize: '2em',
        background: `linear-gradient(135deg, ${bodyData.color}, #ffffff)`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        fontWeight: 'bold'
      }}>
        {bodyData.name}
      </h2>

      {bodyData.description && (
        <p style={{
          margin: '0 0 16px 0',
          fontSize: '0.95em',
          color: '#ddd',
          fontStyle: 'italic',
          borderLeft: `3px solid ${bodyData.color}`,
          paddingLeft: '12px'
        }}>
          {bodyData.description}
        </p>
      )}

      <div style={{ fontSize: '0.9em' }}>
        {bodyData.mass && (
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#aaa', fontWeight: '500' }}>Mass:</span>
            <span style={{ color: '#fff', fontWeight: '600' }}>{bodyData.mass}</span>
          </div>
        )}

        {bodyData.diameter && (
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#aaa', fontWeight: '500' }}>Diameter:</span>
            <span style={{ color: '#fff', fontWeight: '600' }}>{bodyData.diameter}</span>
          </div>
        )}

        {bodyData.surfaceTemp && (
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#aaa', fontWeight: '500' }}>Temperature:</span>
            <span style={{ color: '#fff', fontWeight: '600' }}>{bodyData.surfaceTemp}</span>
          </div>
        )}

        {bodyData.dayLength && (
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#aaa', fontWeight: '500' }}>Day Length:</span>
            <span style={{ color: '#fff', fontWeight: '600' }}>{bodyData.dayLength}</span>
          </div>
        )}

        {bodyData.moons && bodyData.moons.length > 0 && (
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ color: '#aaa', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
              Moons: {bodyData.moons.length}
            </span>
            <div style={{ color: '#ccc', fontSize: '0.85em' }}>
              {bodyData.moons.map(moon => moon.name).join(', ')}
            </div>
          </div>
        )}
      </div>

      <div style={{
        marginTop: '16px',
        paddingTop: '16px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        fontSize: '0.75em',
        color: '#888',
        textAlign: 'center'
      }}>
        Click another body or Free Camera to dismiss
      </div>
    </div>
  );
};
