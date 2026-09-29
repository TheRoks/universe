import { useState } from 'react';
import { stories } from '../../data/stories';
import type { AstronomicalStory } from '../../data/stories';
import { useTime } from '../../hooks/useTime';

export const StoryControls = () => {
  const {
    timeRef,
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
      speed,
      isPlaying,
      focusedBody,
      showLabels,
      showConstellations
    });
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
    <section aria-label="Guided stories" style={{ marginTop: '10px', padding: '8px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '6px' }}>
      <label htmlFor="story-picker" style={{ display: 'block', marginBottom: '5px', color: '#ddd', fontSize: '0.82em' }}>Guided stories</label>
      <select
        id="story-picker"
        value={activeStoryId ?? selectedStoryId}
        disabled={Boolean(activeStory)}
        onChange={(event) => setSelectedStoryId(event.target.value)}
        style={{ boxSizing: 'border-box', width: '100%', padding: '6px', color: 'white', background: '#222', border: '1px solid #555', borderRadius: '4px' }}
      >
        {stories.map((story) => <option key={story.id} value={story.id}>{story.title}</option>)}
      </select>

      {activeStory && step && (
        <div aria-live="polite" style={{ marginTop: '7px', fontSize: '0.78em' }}>
          <strong>{activeStoryStepIndex + 1}/{activeStory.steps.length}: {step.title}</strong>
          <p style={{ margin: '4px 0', color: '#ddd', lineHeight: 1.35 }}>{step.narration}</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '5px', marginTop: '7px' }}>
        {!activeStory ? (
          <button type="button" disabled={!selectedStory} onClick={() => selectedStory && startStory(selectedStory)} style={buttonStyle('#1976d2')}>
            Start story
          </button>
        ) : (
          <>
            <button type="button" onClick={() => moveToStep(activeStoryStepIndex - 1)} disabled={activeStoryStepIndex === 0} aria-label="Previous story step" style={buttonStyle('#444')}>←</button>
            <button type="button" onClick={() => setIsStoryPlaying(!isStoryPlaying)} aria-pressed={isStoryPlaying} style={buttonStyle('#1976d2')}>
              {isStoryPlaying ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={() => moveToStep(activeStoryStepIndex + 1)} disabled={activeStoryStepIndex >= activeStory.steps.length - 1} aria-label="Next story step" style={buttonStyle('#444')}>→</button>
            <button type="button" onClick={stopStory} style={buttonStyle('#733')}>Stop</button>
          </>
        )}
      </div>
      {!activeStory && selectedStory && <div style={{ marginTop: '5px', color: '#bbb', fontSize: '0.72em' }}>{selectedStory.summary}</div>}
    </section>
  );
};

const buttonStyle = (background: string): React.CSSProperties => ({
  flex: 1,
  minWidth: 0,
  padding: '6px 7px',
  color: 'white',
  background,
  border: '1px solid rgba(255,255,255,0.2)',
  borderRadius: '4px',
  cursor: 'pointer'
});
