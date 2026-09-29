import { useTime, useCurrentTime } from '../../hooks/useTime';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import { createSceneUrl } from '../../utils/sceneUrl';
import { ModelLegend } from './ModelLegend';
import { EventExplorer } from './EventExplorer';

export const TimeControls = () => {
  const { timeRef, isPlaying, setIsPlaying, speed, setSpeed, isTrueScale, setIsTrueScale, focusedBody, showLabels, showConstellations, showMissionTrajectories, setSimulationTime } = useTime();
  const currentTime = useCurrentTime();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showPresets, setShowPresets] = useState(false);
  const [isExpanded, setIsExpanded] = useState(!isMobile);
  const [shareUrl, setShareUrl] = useState('');
  const [shareStatus, setShareStatus] = useState('');

  const setCurrentTime = (date: Date) => {
    setSimulationTime(date);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = new Date(e.target.value);
    if (!isNaN(date.getTime())) {
      // Preserve current time of day
      if (currentTime) {
        date.setHours(currentTime.getHours(), currentTime.getMinutes());
      }
      setCurrentTime(date);
    }
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleShareScene = async () => {
    const url = createSceneUrl({
      date: new Date(timeRef.current),
      speed,
      isPlaying,
      focusedBody,
      isTrueScale,
      showLabels,
      showConstellations,
      showMissionTrajectories
    }, window.location.href);
    setShareUrl(url);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable');
      await navigator.clipboard.writeText(url);
      setShareStatus('Scene link copied');
    } catch {
      setShareStatus('Select the link below and copy it');
    }
  };

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setIsExpanded(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!currentTime) return null;

  if (!isExpanded) {
    return (
      <button
        type="button"
        className="mobile-hit-target"
        aria-expanded={false}
        onClick={() => setIsExpanded(true)}
        style={{
          position: 'absolute',
          bottom: isMobile ? 80 : 20,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: isMobile ? '12px 20px' : '8px 12px',
          background: 'rgba(20, 20, 30, 0.9)',
          color: 'white',
          border: '2px solid rgba(255,255,255,0.3)',
          borderRadius: '24px',
          backdropFilter: 'blur(10px)',
          zIndex: 1000,
          cursor: 'pointer',
          fontSize: isMobile ? '1em' : '0.9em',
          fontWeight: 'bold',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
        }}
      >
        ⏱️ Time Controls
      </button>
    );
  }

  return (
    <div style={{
      position: 'absolute',
      bottom: isMobile ? 10 : 20,
      left: isMobile ? 10 : '50%',
      right: isMobile ? 10 : 'auto',
      transform: isMobile ? 'none' : 'translateX(-50%)',
      color: 'white',
      background: 'rgba(20, 20, 30, 0.8)',
      padding: isMobile ? '10px' : '16px',
      borderRadius: isMobile ? '8px' : '12px',
      display: 'flex',
      flexDirection: 'column',
      gap: isMobile ? '8px' : '10px',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.1)',
      fontFamily: 'monospace',
      zIndex: 1000,
      fontSize: isMobile ? '0.85em' : '1em',
      boxSizing: 'border-box',
      maxHeight: 'calc(100dvh - 20px)',
      overflowY: 'auto'
    }}>
      <div style={{ textAlign: 'center', fontSize: '1.2em', fontWeight: 'bold', position: 'relative' }}>
        {format(currentTime, 'yyyy-MM-dd HH:mm')}
        {isMobile && (
          <button
            type="button"
            className="mobile-hit-target"
            aria-label="Collapse time controls"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(false)}
            style={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              color: '#aaa',
              fontSize: '1em',
              padding: '5px',
              cursor: 'pointer'
            }}
          >✕</button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="mobile-hit-target"
          onClick={togglePlay}
          style={{
            cursor: 'pointer',
            padding: '8px 16px',
            background: isPlaying ? '#ff4444' : '#44ff44',
            border: 'none',
            borderRadius: '4px',
            color: 'black',
            fontWeight: 'bold'
          }}
        >
          {isPlaying ? 'PAUSE' : 'PLAY'}
        </button>

        <input
          className="mobile-hit-target"
          type="date"
          value={format(currentTime, 'yyyy-MM-dd')}
          onChange={handleDateChange}
          style={{
            padding: '8px',
            borderRadius: '4px',
            border: '1px solid #444',
            background: '#222',
            color: 'white',
            fontSize: isMobile ? '0.9em' : '1em'
          }}
        />

        <button
          type="button"
          className="mobile-hit-target"
          onClick={() => setShowPresets(!showPresets)}
          style={{
            cursor: 'pointer',
            padding: '8px 12px',
            background: '#3366cc',
            border: 'none',
            borderRadius: '4px',
            color: 'white',
            fontWeight: 'bold',
            fontSize: isMobile ? '0.85em' : '0.9em'
          }}
        >
          {showPresets ? '✕' : '⏱️ Events'}
        </button>
      </div>

      {showPresets && <EventExplorer onClose={() => setShowPresets(false)} />}

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.8em' }}>Speed:</span>
        <input
          className="mobile-hit-target"
          type="range"
          min="-365"
          max="365"
          step="1"
          value={speed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          style={{ width: isMobile ? '120px' : '200px', flex: isMobile ? 1 : 'none' }}
        />
        <span style={{ width: '80px', textAlign: 'right', fontSize: '0.8em' }}>
          {speed} days/s
        </span>
      </div>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center' }}>
        <label className="mobile-hit-target" style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9em', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={isTrueScale}
            onChange={(e) => setIsTrueScale(e.target.checked)}
          />
          Use physical body radii
        </label>
      </div>

      <button
        type="button"
        className="mobile-hit-target"
        onClick={() => void handleShareScene()}
        style={{
          padding: '7px 10px',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: '4px',
          background: '#285b77',
          color: 'white',
          cursor: 'pointer'
        }}
      >
        Copy scene link
      </button>
      <div role="status" aria-live="polite" style={{ minHeight: '1em', textAlign: 'center', fontSize: '0.75em', color: '#bbb' }}>
        {shareStatus}
      </div>
      {shareUrl && (
        <input
          type="url"
          aria-label="Shareable scene URL"
          readOnly
          value={shareUrl}
          onFocus={(event) => event.currentTarget.select()}
          style={{
            boxSizing: 'border-box',
            width: '100%',
            padding: '6px',
            background: '#111',
            color: '#ddd',
            border: '1px solid #555',
            borderRadius: '4px',
            fontSize: '0.75em'
          }}
        />
      )}
      <ModelLegend isTrueScale={isTrueScale} />
    </div>
  );
};
