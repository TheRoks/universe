import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { getDefaultSceneUrlState, parseSceneUrl, type SceneUrlState } from '../utils/sceneUrl';

import { readOrbitQuality, saveOrbitQuality, type OrbitQuality } from '../utils/orbitQuality';
import type { SceneViewOptions } from '../utils/sceneViewOptions';
import type { LightTarget, SignalAnchor } from '../utils/lightTravel';

export type LinkedMoment = {
  timestamp: number;
  label: string;
} & ({ view: 'eclipse-replay'; location: ObserverLocation & { name: string } } | { view: 'jupiter-telescope' });

export type ViewMode = 'solar-system' | 'observer-sky' | 'augmented-sky' | 'eclipse-replay' | 'world-comparison' | 'light-travel' | 'jupiter-telescope' | 'mars-horizon' | 'lunar-terrain' | 'observed-earth' | 'stellar-neighborhood' | 'apophis-flyby' | 'planet-visibility' | 'moon-perspectives' | 'mars-terrain' | 'solar-storm' | 'transit-explorer';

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
  orbitQuality: OrbitQuality;
  setOrbitQuality: (quality: OrbitQuality) => void;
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
  viewOptions: SceneViewOptions | undefined;
  setViewMode: (mode: ViewMode) => void;
  venusEarthView: boolean;
  setVenusEarthView: (enabled: boolean) => void;
  lunarLandmark: string | null;
  setLunarLandmark: (id: string | null) => void;
  showEarthTerminator: boolean;
  showSunDirection: boolean;
  setShowSunDirection: (show: boolean) => void;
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
  navigationRevision: number;
  linkedMoment: LinkedMoment | null;
  setLinkedMoment: (moment: LinkedMoment | null) => void;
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
  const [initial] = useState(() => ({ ...getDefaultSceneUrlState(), ...parseSceneUrl(window.location.search) }));
  const [lightTarget, setLightTarget] = useState<LightTarget>(initial.lightTarget ?? 'sun');
  const [lightAnchor, setLightAnchor] = useState<SignalAnchor>(initial.lightAnchor ?? 'emission');
  const timeRef = useRef(initial.isLive ? new Date() : new Date(initial.date));
  const clockRef = useRef({ live: initial.isLive, playing: !initial.isLive && initial.isPlaying });
  const [isLive, setIsLiveState] = useState(initial.isLive);
  const [isPlayingState, setIsPlayingState] = useState(!initial.isLive && initial.isPlaying);
  const [speed, setSpeedState] = useState(initial.speed);
  const [orbitQuality, setOrbitQualityState] = useState(readOrbitQuality);
  const [isTrueScaleState, setIsTrueScaleState] = useState(initial.isTrueScale);
  const [focusedBodyState, setFocusedBodyState] = useState(initial.focusedBody);
  const [showConstellationsState, setShowConstellationsState] = useState(initial.showConstellations);
  const [showLabelsState, setShowLabelsState] = useState(initial.showLabels);
  const [showMissionTrajectoriesState, setShowMissionTrajectoriesState] = useState(initial.showMissionTrajectories);
  const [viewMode, setViewModeState] = useState<ViewMode>(initial.viewMode ?? 'solar-system');
  const [viewOptions, setViewOptions] = useState(initial.viewOptions);
  const [venusEarthView, setVenusEarthView] = useState(false);
  const [lunarLandmark, setLunarLandmark] = useState<string | null>(null);
  const [showSunDirection, setShowSunDirection] = useState(false);
  const [showEarthTerminator, setShowEarthTerminator] = useState(true);
  const [observerLocation, setObserverLocationState] = useState<ObserverLocation | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeStoryStepIndex, setActiveStoryStepIndex] = useState(0);
  const [isStoryPlaying, setIsStoryPlaying] = useState(false);
  const [storyRestoreState, setStoryRestoreState] = useState<StoryRestoreState | null>(null);
  const [sceneRevision, setSceneRevision] = useState(0);
  const [linkedMoment, setLinkedMoment] = useState<LinkedMoment | null>(null);
  const [navigationRevision, setNavigationRevision] = useState(0);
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

  const setOrbitQuality = useCallback((quality: OrbitQuality) => {
    saveOrbitQuality(quality);
    setOrbitQualityState(quality);
  }, []);

  const setViewMode = useCallback((mode: ViewMode) => {
    if (mode === viewMode) return;
    setViewModeState(mode);
    setViewOptions(undefined);
    recordSceneChange();
  }, [recordSceneChange, viewMode]);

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
    setLinkedMoment(null);
    setViewModeState(scene.viewMode ?? 'solar-system');
    setViewOptions(scene.viewOptions);
    setLightTarget(scene.lightTarget ?? 'sun');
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
    setNavigationRevision((revision) => revision + 1);
    recordSceneChange();
  }, [clearStory, recordSceneChange]);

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
      orbitQuality,
      setOrbitQuality,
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
      viewOptions,
      setViewMode,
      venusEarthView,
      setVenusEarthView,
      lunarLandmark,
      setLunarLandmark,
      showEarthTerminator,
      showSunDirection,
      setShowSunDirection,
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
      navigationRevision,
      linkedMoment,
      setLinkedMoment,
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
