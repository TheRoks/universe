import { useState } from 'react';
import { useTime } from '../../hooks/useTime';
import { createShareableSceneUrl } from '../../utils/sceneUrl';
import type { SceneViewOptions } from '../../utils/sceneViewOptions';
import { SaveSceneButton } from './SaveSceneButton';

export const ShareExperience = ({ timestamp, focus, options }: { timestamp?: number; focus?: string; options?: SceneViewOptions }) => {
  const { viewMode, timeRef, isLive, speed, focusedBody, isTrueScale, showLabels, showConstellations, showMissionTrajectories } = useTime();
  const [shared, setShared] = useState<{ link: string; selection: string } | null>(null);
  const [status, setStatus] = useState('');
  const selection = JSON.stringify({ timestamp, focus, options });
  const link = shared?.selection === selection ? shared.link : '';

  const sceneLink = () => createShareableSceneUrl({
    viewMode,
    viewOptions: options,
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
    setShared({ link: url, selection });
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
      <span className="sr-only" role="status">{link && status}</span>
    </div>
  );
};
