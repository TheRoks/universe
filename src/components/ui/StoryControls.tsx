import { useState } from 'react';
import { stories } from '../../data/stories';
import type { AstronomicalStory } from '../../data/stories';
import { useTime } from '../../hooks/useTime';

export const StoryControls = () => {
  const {
    timeRef,
    isLive,
    setLiveMode,
    isPlaying,
    setIsPlaying,
    speed,
    setSpeed,
    focusedBody,
    setFocusedBody,
    showLabels,
    setShowLabels,
    showConstellations,
    setShowConstellations,
    activeStoryId,
    setActiveStoryId,
    activeStoryStepIndex,
    setActiveStoryStepIndex,
    isStoryPlaying,
    setIsStoryPlaying,
    setSimulationTime,
    storyRestoreState,
    setStoryRestoreState
  } = useTime();
  const [selectedStoryId, setSelectedStoryId] = useState(stories[0]?.id ?? '');
  const activeStory = stories.find((story) => story.id === activeStoryId);
  const selectedStory = stories.find((story) => story.id === selectedStoryId);
  const step = activeStory?.steps[activeStoryStepIndex];

  const startStory = (story: AstronomicalStory) => {
    setStoryRestoreState({
      date: new Date(timeRef.current),
      isLive,
      speed,
      isPlaying,
      focusedBody,
      showLabels,
      showConstellations
    });
    if (isLive) setLiveMode(false);
    setActiveStoryStepIndex(0);
    setIsStoryPlaying(true);
    setActiveStoryId(story.id);
  };

  const stopStory = () => {
    const previous = storyRestoreState;
    if (previous) {
      setSimulationTime(previous.date);
      setSpeed(previous.speed);
      setFocusedBody(previous.focusedBody);
      setShowLabels(previous.showLabels);
      setShowConstellations(previous.showConstellations);
      setIsPlaying(previous.isPlaying);
      if (previous.isLive) setLiveMode(true);
    }
    setStoryRestoreState(null);
    setIsStoryPlaying(false);
    setActiveStoryId(null);
    setActiveStoryStepIndex(0);
  };

  const moveToStep = (nextIndex: number) => {
    if (!activeStory) return;
    setIsStoryPlaying(false);
    setActiveStoryStepIndex(Math.max(0, Math.min(nextIndex, activeStory.steps.length - 1)));
  };

  return (
    <section className="story-tools" aria-label="Guided stories">
      <label className="field-label" htmlFor="story-picker">Choose a journey</label>
      <select
        id="story-picker"
        value={activeStoryId ?? selectedStoryId}
        disabled={Boolean(activeStory)}
        onChange={(event) => setSelectedStoryId(event.target.value)}
      >
        {stories.map((story) => <option key={story.id} value={story.id}>{story.title}</option>)}
      </select>

      {activeStory && step && (
        <div className="story-step" aria-live="polite">
          <span className="eyebrow">Chapter {activeStoryStepIndex + 1} of {activeStory.steps.length}</span>
          <strong>{step.title}</strong>
          <p>{step.narration}</p>
        </div>
      )}

      <div className="story-actions">
        {!activeStory ? (
          <button className="primary-button" type="button" disabled={!selectedStory} onClick={() => selectedStory && startStory(selectedStory)}>
            Start story
          </button>
        ) : (
          <>
            <button className="subtle-button" type="button" onClick={() => moveToStep(activeStoryStepIndex - 1)} disabled={activeStoryStepIndex === 0} aria-label="Previous story step">←</button>
            <button className="primary-button" type="button" onClick={() => setIsStoryPlaying(!isStoryPlaying)} aria-pressed={isStoryPlaying}>
              {isStoryPlaying ? 'Pause' : 'Play'}
            </button>
            <button className="subtle-button" type="button" onClick={() => moveToStep(activeStoryStepIndex + 1)} disabled={activeStoryStepIndex >= activeStory.steps.length - 1} aria-label="Next story step">→</button>
            <button className="subtle-button story-stop" type="button" onClick={stopStory}>Stop</button>
          </>
        )}
      </div>
      {!activeStory && selectedStory && <p className="story-summary">{selectedStory.summary}</p>}
    </section>
  );
};
