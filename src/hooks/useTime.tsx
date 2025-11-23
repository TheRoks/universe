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
  advanceTime: (delta: number) => void;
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

  const speedRef = useRef(speed);
  const targetSpeedRef = useRef(speed);

  useEffect(() => {
    targetSpeedRef.current = speed;
  }, [speed]);

  // We no longer run the loop here. Instead, we expose a function to advance time
  // which will be called by the TimeUpdater component inside the Canvas.
  // This ensures time updates are synchronized with the render loop.

  const advanceTime = (delta: number) => {
    if (isPlaying && timeRef.current) {
      // Smoothly interpolate speed
      // Lerp factor: higher = faster transition
      const damping = 2.0;
      speedRef.current += (targetSpeedRef.current - speedRef.current) * Math.min(1, delta * damping);

      const daysToAdd = speedRef.current * delta;
      const newTime = timeRef.current.getTime() + daysToAdd * 24 * 60 * 60 * 1000;
      timeRef.current.setTime(newTime);
    }
  };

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
      advanceTime,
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
