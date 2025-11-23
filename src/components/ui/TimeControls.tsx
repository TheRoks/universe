import { useTime, useCurrentTime } from '../../hooks/useTime';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';

// Significant astronomical events
const TIME_PRESETS = [
  { label: 'Today', date: new Date() },
  { label: 'Solar Eclipse 2024', date: new Date('2024-04-08T18:00:00Z') },
  { label: 'Great Conjunction 2020', date: new Date('2020-12-21T18:00:00Z') },
  { label: 'Venus Transit 2012', date: new Date('2012-06-06T01:00:00Z') },
  { label: 'Moon Landing 1969', date: new Date('1969-07-20T20:17:00Z') },
  { label: 'Halley\'s Comet 1986', date: new Date('1986-02-09T12:00:00Z') },
];

export const TimeControls = () => {
  const { timeRef, isPlaying, setIsPlaying, speed, setSpeed, isTrueScale, setIsTrueScale } = useTime();
  const currentTime = useCurrentTime();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showPresets, setShowPresets] = useState(false);
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  const setCurrentTime = (date: Date) => {
    if (timeRef.current) {
      timeRef.current.setTime(date.getTime());
      // Force update display immediately
      // setDisplayTime(new Date(date)); // No need, the interval will pick it up or we can force it if we expose setDisplayTime
    }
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

  const handlePresetClick = (date: Date) => {
    setCurrentTime(new Date(date));
    setShowPresets(false);
  };

  if (!isExpanded) {
    return (
      <button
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
      fontSize: isMobile ? '0.85em' : '1em'
    }}>
      <div style={{ textAlign: 'center', fontSize: '1.2em', fontWeight: 'bold', position: 'relative' }}>
        {format(currentTime, 'yyyy-MM-dd HH:mm')}
        {isMobile && (
          <button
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

      {/* Time Presets */}
      {showPresets && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
          gap: '6px',
          padding: '8px',
          background: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '6px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          {TIME_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => handlePresetClick(preset.date)}
              style={{
                cursor: 'pointer',
                padding: isMobile ? '6px 8px' : '8px 12px',
                background: 'rgba(51, 102, 204, 0.6)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '4px',
                color: 'white',
                fontSize: isMobile ? '0.75em' : '0.85em',
                fontWeight: '500',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(51, 102, 204, 0.9)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(51, 102, 204, 0.6)'}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.8em' }}>Speed:</span>
        <input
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
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9em', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={isTrueScale}
            onChange={(e) => setIsTrueScale(e.target.checked)}
          />
          True Scale (Realistic Sizes)
        </label>
      </div>
    </div>
  );
};
