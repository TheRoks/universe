import { useEffect, useEffectEvent, useRef } from 'react';
import { useTime } from '../../hooks/useTime';
import {
  createSceneUrl,
  getDefaultSceneUrlState,
  parseSceneUrl
} from '../../utils/sceneUrl';

export const SceneUrlSync = () => {
  const {
    timeRef,
    viewMode,
    lightTarget,
    lightAnchor,
    isLive,
    isPlaying,
    speed,
    isTrueScale,
    focusedBody,
    showLabels,
    showConstellations,
    showMissionTrajectories,
    sceneRevision,
    applySceneUrlState
  } = useTime();
  const suppressHistoryRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);

  const appendView = useEffectEvent(() => ({
    viewMode: viewMode === 'observer-sky' || viewMode === 'light-travel' ? viewMode : undefined,
    lightTarget,
    lightAnchor,
  }));

  useEffect(() => {
    const initialScene = parseSceneUrl(window.location.search);
    if (initialScene) applySceneUrlState(initialScene);

    const handlePopState = () => {
      suppressHistoryRef.current = true;
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      suppressTimerRef.current = window.setTimeout(() => {
        suppressHistoryRef.current = false;
        suppressTimerRef.current = null;
      }, 1000);

      applySceneUrlState(
        parseSceneUrl(window.location.search) ?? getDefaultSceneUrlState()
      );
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (suppressTimerRef.current !== null) window.clearTimeout(suppressTimerRef.current);
    };
  }, [applySceneUrlState]);

  useEffect(() => {
    if (sceneRevision === 0) return;
    if (suppressHistoryRef.current) {
      suppressHistoryRef.current = false;
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
        suppressTimerRef.current = null;
      }
      return;
    }

    const timeout = window.setTimeout(() => {
      const nextUrl = createSceneUrl({
        ...appendView(),
        isLive,
        date: new Date(timeRef.current),
        speed,
        isPlaying,
        focusedBody,
        isTrueScale,
        showLabels,
        showConstellations,
        showMissionTrajectories
      }, window.location.href);

      if (nextUrl !== window.location.href) {
        window.history.pushState({ solarSystemScene: true }, '', nextUrl);
      }
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [
    sceneRevision,
    timeRef,
    isLive,
    isPlaying,
    speed,
    focusedBody,
    isTrueScale,
    showLabels,
    showConstellations,
    showMissionTrajectories
  ]);

  useEffect(() => {
    if (sceneRevision === 0 || isLive) return;

    const interval = window.setInterval(() => {
      if (!parseSceneUrl(window.location.search)) return;

      const nextUrl = createSceneUrl({
        ...appendView(),
        isLive,
        date: new Date(timeRef.current),
        speed,
        isPlaying,
        focusedBody,
        isTrueScale,
        showLabels,
        showConstellations,
        showMissionTrajectories
      }, window.location.href);

      if (nextUrl !== window.location.href) {
        window.history.replaceState({ solarSystemScene: true }, '', nextUrl);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    sceneRevision,
    timeRef,
    isLive,
    isPlaying,
    speed,
    focusedBody,
    isTrueScale,
    showLabels,
    showConstellations,
    showMissionTrajectories
  ]);

  return null;
};
