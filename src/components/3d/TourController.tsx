import { useEffect } from 'react';
import { stories } from '../../data/stories';
import { useTime } from '../../hooks/useTime';

export const TourController = () => {
  const {
    activeStoryId,
    activeStoryStepIndex,
    isStoryPlaying,
    setActiveStoryStepIndex,
    setIsStoryPlaying,
    setFocusedBody,
    setSimulationTime,
    setIsPlaying,
    setSpeed,
    setShowLabels,
    setShowConstellations
  } = useTime();
  const story = stories.find((item) => item.id === activeStoryId);
  const step = story?.steps[activeStoryStepIndex];

  useEffect(() => {
    if (!step) return;
    setFocusedBody(step.cameraTarget || step.targetBody);
    setSimulationTime(new Date(step.simulationDate));
    setSpeed(step.rate);
    setIsPlaying(false);
    if (step.overlays?.labels !== undefined) setShowLabels(step.overlays.labels);
    if (step.overlays?.constellations !== undefined) setShowConstellations(step.overlays.constellations);
  }, [
    activeStoryId,
    activeStoryStepIndex,
    step,
    setFocusedBody,
    setSimulationTime,
    setSpeed,
    setIsPlaying,
    setShowLabels,
    setShowConstellations
  ]);

  useEffect(() => {
    if (!story || !step || !isStoryPlaying) return;
    if (activeStoryStepIndex >= story.steps.length - 1) {
      setIsStoryPlaying(false);
      return;
    }

    const timeout = window.setTimeout(() => {
      setActiveStoryStepIndex((index) => Math.min(index + 1, story.steps.length - 1));
    }, step.durationMs);
    return () => window.clearTimeout(timeout);
  }, [story, step, activeStoryId, activeStoryStepIndex, isStoryPlaying, setActiveStoryStepIndex, setIsStoryPlaying]);

  return null;
};
