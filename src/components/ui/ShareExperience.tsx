import { useState } from 'react';
import { useTime } from '../../hooks/useTime';
import { createShareableSceneUrl } from '../../utils/sceneUrl';
import { SaveSceneButton } from './SaveSceneButton';

export const ShareExperience = ({ timestamp, focus }: { timestamp?: number; focus?: string }) => {
  const { viewMode, timeRef, isLive, speed, focusedBody, isTrueScale, showLabels, showConstellations, showMissionTrajectories } = useTime();
  const [link, setLink] = useState('');
  const [status, setStatus] = useState('');

  const sceneLink = () => createShareableSceneUrl({
    viewMode,
    isLive: false,
    date: new Date(timestamp ?? (isLive ? Date.now() : timeRef.current.getTime())),
    isPlaying: false,
    speed,
    focusedBody: focus ?? focusedBody,
    isTrueScale,
    showLabels,
    showConstellations,
    showMissionTrajectories,
  }, window.location.href);

  const share = async () => {
    const url = sceneLink();
    setLink(url);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable');
      await navigator.clipboard.writeText(url);
      setStatus('Experience link copied.');
    } catch {
      setStatus('Copy the experience link below.');
    }
  };

  return (
    <div className="experience-share">
      <button type="button" className="subtle-button" onClick={() => void share()}>Share experience</button>
      <SaveSceneButton link={sceneLink} />
      {link && <label className="field-label">Experience link
        <input type="url" readOnly value={link} onFocus={(event) => event.currentTarget.select()} />
      </label>}
      <span className="sr-only" role="status">{status}</span>
    </div>
  );
};
