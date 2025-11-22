import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

interface TimeContextType {
  timeRef: React.RefObject<Date>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  speed: number; // days per second
  setSpeed: (speed: number) => void;
  isTrueScale: boolean;
  setIsTrueScale: (isTrueScale: boolean) => void;
  focusedBody: string | null;
  setFocusedBody: (id: string | null) => void;
  showConstellations: boolean;
  setShowConstellations: (show: boolean) => void;
  showLabels: boolean;
  setShowLabels: (show: boolean) => void;
  isTouring: boolean;
  setIsTouring: (isTouring: boolean) => void;
}

const TimeContext = createContext<TimeContextType | undefined>(undefined);

export const TimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const timeRef = useRef(new Date());
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1); // 1 day per second
  const [isTrueScale, setIsTrueScale] = useState(false);
  const [focusedBody, setFocusedBody] = useState<string | null>('sun');
  const [showConstellations, setShowConstellations] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [isTouring, setIsTouring] = useState(false);

  useEffect(() => {
    let animationFrame: number;
    let lastTimestamp: number;

    const loop = (timestamp: number) => {
      if (!lastTimestamp) lastTimestamp = timestamp;
      const delta = (timestamp - lastTimestamp) / 1000; // seconds
      lastTimestamp = timestamp;

      if (isPlaying) {
        // Update the ref directly without triggering a re-render
        if (timeRef.current) {
          const daysToAdd = speed * delta;
          const newTime = timeRef.current.getTime() + daysToAdd * 24 * 60 * 60 * 1000;
          timeRef.current.setTime(newTime);
        }
      }
      animationFrame = requestAnimationFrame(loop);
    };

    animationFrame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrame);
  }, [isPlaying, speed]);

  return (
    <TimeContext.Provider value={{
      timeRef, isPlaying, setIsPlaying, speed, setSpeed,
      isTrueScale,
      setIsTrueScale,
      focusedBody,
      setFocusedBody,
      showConstellations,
      setShowConstellations,
      showLabels,
      setShowLabels,
      isTouring,
      setIsTouring,
    }}>
      {children}
    </TimeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTime = () => {
  const context = useContext(TimeContext);
  if (!context) throw new Error('useTime must be used within a TimeProvider');
  return context;
};

// Hook for UI components that need to display the time
// Updates at 10 FPS to avoid excessive re-renders
// eslint-disable-next-line react-refresh/only-export-components
export const useCurrentTime = () => {
  const { timeRef, isPlaying } = useTime();
  const [displayTime, setDisplayTime] = useState<Date | null>(null);

  useEffect(() => {
    // Initialize display time
    if (timeRef.current) {
      setDisplayTime(new Date(timeRef.current));
    }
  }, [timeRef]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      if (timeRef.current) {
        setDisplayTime(new Date(timeRef.current));
      }
    }, 100); // 10 FPS

    return () => clearInterval(interval);
  }, [isPlaying, timeRef]);

  return displayTime;
};
