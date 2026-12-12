import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import type { SceneUrlState } from '../utils/sceneUrl';

import type { LightTarget, SignalAnchor } from '../utils/lightTravel';

export type ViewMode = 'solar-system' | 'observer-sky' | 'augmented-sky' | 'eclipse-replay' | 'world-comparison' | 'light-travel' | 'jupiter-telescope' | 'mars-horizon' | 'lunar-terrain' | 'observed-earth' | 'stellar-neighborhood';

interface TimeContextType {
  timeRef: React.RefObject<Date>;
  lightTarget: LightTarget;
  lightAnchor: SignalAnchor;
  setLightTarget: (target: LightTarget) => void;
  isLive: boolean;
  setLiveMode: (live: boolean) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  speed: number;
  setSpeed: (speed: number) => void;
  isTrueScale: boolean;
  setIsTrueScale: (isTrueScale: boolean) => void;
  focusedBody: string | null;
  setFocusedBody: (id: string | null) => void;
  showConstellations: boolean;
  setShowConstellations: (show: boolean) => void;
  showLabels: boolean;
  setShowLabels: (show: boolean) => void;
  showMissionTrajectories: boolean;
  setShowMissionTrajectories: (show: boolean) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  venusEarthView: boolean;
  setVenusEarthView: (enabled: boolean) => void;
  lunarLandmark: string | null;
  setLunarLandmark: (id: string | null) => void;
  showEarthTerminator: boolean;
  setShowEarthTerminator: (show: boolean) => void;
  observerLocation: ObserverLocation | null;
  setObserverLocation: (location: ObserverLocation) => void;
  activeStoryId: string | null;
  setActiveStoryId: (id: string | null) => void;
  activeStoryStepIndex: number;
  setActiveStoryStepIndex: (index: number | ((current: number) => number)) => void;
  isStoryPlaying: boolean;
  setIsStoryPlaying: (playing: boolean) => void;
  storyRestoreState: StoryRestoreState | null;
  setStoryRestoreState: (state: StoryRestoreState | null) => void;
  sceneRevision: number;
  simulationTimeRevision: number;
  applySceneUrlState: (state: SceneUrlState) => void;
  setSimulationTime: (date: Date) => void;
  advanceTime: (delta: number) => void;
}

export interface ObserverLocation {
  name?: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

export interface StoryRestoreState {
  date: Date;
  isLive: boolean;
  speed: number;
  isPlaying: boolean;
  focusedBody: string | null;
  showLabels: boolean;
  showConstellations: boolean;
}

const TimeContext = createContext<TimeContextType | undefined>(undefined);

export const TimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lightTarget, setLightTarget] = useState<LightTarget>('sun');
  const [lightAnchor, setLightAnchor] = useState<SignalAnchor>('emission');
  const timeRef = useRef(new Date());
  const clockRef = useRef({ live: false, playing: true });
  const [isLive, setIsLiveState] = useState(false);
  const [isPlayingState, setIsPlayingState] = useState(true);
  const [speed, setSpeedState] = useState(1);
  const [isTrueScaleState, setIsTrueScaleState] = useState(false);
  // Start with a neutral overview so the initial camera and welcome panel agree.
  const [focusedBodyState, setFocusedBodyState] = useState<string | null>(null);
  const [showConstellationsState, setShowConstellationsState] = useState(false);
  const [showLabelsState, setShowLabelsState] = useState(true);
  const [showMissionTrajectoriesState, setShowMissionTrajectoriesState] = useState(false);
  const [viewMode, setViewModeState] = useState<ViewMode>('solar-system');
  const [venusEarthView, setVenusEarthView] = useState(false);
  const [lunarLandmark, setLunarLandmark] = useState<string | null>(null);
  const [showEarthTerminator, setShowEarthTerminator] = useState(true);
  const [observerLocation, setObserverLocationState] = useState<ObserverLocation | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeStoryStepIndex, setActiveStoryStepIndex] = useState(0);
  const [isStoryPlaying, setIsStoryPlaying] = useState(false);
  const [storyRestoreState, setStoryRestoreState] = useState<StoryRestoreState | null>(null);
  const [sceneRevision, setSceneRevision] = useState(0);
  const [simulationTimeRevision, setSimulationTimeRevision] = useState(0);

  const speedRef = useRef(speed);
  const targetSpeedRef = useRef(speed);

  useEffect(() => {
    targetSpeedRef.current = speed;
  }, [speed]);

  const recordSceneChange = useCallback(() => setSceneRevision((revision) => revision + 1), []);

  const setIsPlaying = useCallback((playing: boolean) => {
    clockRef.current.playing = playing;
    setIsPlayingState(playing);
    recordSceneChange();
  }, [recordSceneChange]);

  const setSpeed = useCallback((nextSpeed: number) => {
    setSpeedState(nextSpeed);
    recordSceneChange();
  }, [recordSceneChange]);

  const setIsTrueScale = useCallback((nextIsTrueScale: boolean) => {
    setIsTrueScaleState(nextIsTrueScale);
    recordSceneChange();
  }, [recordSceneChange]);

  const setFocusedBody = useCallback((id: string | null) => {
    setFocusedBodyState(id);
    recordSceneChange();
  }, [recordSceneChange]);

  const setShowConstellations = useCallback((show: boolean) => {
    setShowConstellationsState(show);
    recordSceneChange();
  }, [recordSceneChange]);

  const setShowLabels = useCallback((show: boolean) => {
    setShowLabelsState(show);
    recordSceneChange();
  }, [recordSceneChange]);

  const setShowMissionTrajectories = useCallback((show: boolean) => {
    setShowMissionTrajectoriesState(show);
    recordSceneChange();
  }, [recordSceneChange]);

  const setViewMode = useCallback((mode: ViewMode) => {
    setViewModeState(mode);
  }, []);

  const setObserverLocation = useCallback((location: ObserverLocation) => {
    setObserverLocationState(location);
  }, []);

  const clearStory = useCallback(() => {
    setActiveStoryId(null);
    setActiveStoryStepIndex(0);
    setIsStoryPlaying(false);
    setStoryRestoreState(null);
  }, []);

  const setLiveMode = useCallback((live: boolean) => {
    clockRef.current = { live, playing: false };
    timeRef.current.setTime(Date.now());
    setIsLiveState(live);
    setIsPlayingState(false);
    if (live) clearStory();
    setSimulationTimeRevision((revision) => revision + 1);
    recordSceneChange();
  }, [clearStory, recordSceneChange]);

  const setSimulationTime = useCallback((date: Date) => {
    clockRef.current.live = false;
    setIsLiveState(false);
    timeRef.current.setTime(date.getTime());
    setSimulationTimeRevision((revision) => revision + 1);
    recordSceneChange();
  }, [recordSceneChange]);

  const applySceneUrlState = useCallback((scene: SceneUrlState) => {
    setViewModeState(scene.viewMode ?? 'solar-system');
    if (scene.lightTarget) setLightTarget(scene.lightTarget);
    setLightAnchor(scene.lightAnchor ?? 'emission');
    const live = scene.isLive;
    clockRef.current.live = live;
    setIsLiveState(live);
    const timestamp = live ? Date.now() : scene.date?.getTime();
    if (timestamp !== undefined && Number.isFinite(timestamp)) {
      timeRef.current.setTime(timestamp);
      setSimulationTimeRevision((revision) => revision + 1);
    }
    const playing = live ? false : scene.isPlaying;
    if (playing !== undefined) {
      clockRef.current.playing = playing;
      setIsPlayingState(playing);
    }
    if (live) clearStory();
    if (scene.speed !== undefined) setSpeedState(scene.speed);
    if (scene.isTrueScale !== undefined) setIsTrueScaleState(scene.isTrueScale);
    if (scene.focusedBody !== undefined) setFocusedBodyState(scene.focusedBody);
    if (scene.showConstellations !== undefined) setShowConstellationsState(scene.showConstellations);
    if (scene.showLabels !== undefined) setShowLabelsState(scene.showLabels);
    if (scene.showMissionTrajectories !== undefined) setShowMissionTrajectoriesState(scene.showMissionTrajectories);
  }, [clearStory]);

  const advanceTime = useCallback((delta: number) => {
    if (clockRef.current.live) {
      timeRef.current.setTime(Date.now());
    } else if (clockRef.current.playing) {
      const damping = 2.0;
      speedRef.current += (targetSpeedRef.current - speedRef.current) * Math.min(1, delta * damping);
      const daysToAdd = speedRef.current * delta;
      const newTime = timeRef.current.getTime() + daysToAdd * 24 * 60 * 60 * 1000;
      timeRef.current.setTime(newTime);
    }
  }, []);

  return (
    <TimeContext.Provider value={{
      timeRef,
      lightTarget,
      lightAnchor,
      setLightTarget,
      isLive,
      setLiveMode,
      isPlaying: isPlayingState,
      setIsPlaying,
      speed,
      setSpeed,
      isTrueScale: isTrueScaleState,
      setIsTrueScale,
      focusedBody: focusedBodyState,
      setFocusedBody,
      showConstellations: showConstellationsState,
      setShowConstellations,
      showLabels: showLabelsState,
      setShowLabels,
      showMissionTrajectories: showMissionTrajectoriesState,
      setShowMissionTrajectories,
      viewMode,
      setViewMode,
      venusEarthView,
      setVenusEarthView,
      lunarLandmark,
      setLunarLandmark,
      showEarthTerminator,
      setShowEarthTerminator,
      observerLocation,
      setObserverLocation,
      activeStoryId,
      setActiveStoryId,
      activeStoryStepIndex,
      setActiveStoryStepIndex,
      isStoryPlaying,
      setIsStoryPlaying,
      storyRestoreState,
      setStoryRestoreState,
      sceneRevision,
      simulationTimeRevision,
      applySceneUrlState,
      setSimulationTime,
      advanceTime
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

// Hook for UI components that need to display the simulation time.
// Refresh every second in Live mode, or ten times per second while simulating.
// eslint-disable-next-line react-refresh/only-export-components
export const useCurrentTime = () => {
  const { timeRef, isLive, isPlaying, simulationTimeRevision } = useTime();
  const [displayTime, setDisplayTime] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setDisplayTime(isLive ? new Date() : new Date(timeRef.current));
    update();
    if (!isLive && !isPlaying) return;

    const interval = window.setInterval(update, isLive ? 1000 : 100);
    if (isLive) document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(interval);
      if (isLive) document.removeEventListener('visibilitychange', update);
    };
  }, [isLive, isPlaying, simulationTimeRevision, timeRef]);

  return displayTime;
};
