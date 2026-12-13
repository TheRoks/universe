import { useEffect, useState } from 'react';
import { saveScene } from '../../utils/savedScenes';

const feedback = {
  saved: 'Scene saved in this browser.',
  duplicate: 'This scene is already saved.',
  temporary: 'Scene saved for this visit.',
  invalid: 'This scene could not be saved.',
} as const;

export const SaveSceneButton = ({ link, className = 'subtle-button' }: { link: () => string; className?: string }) => {
  const [result, setResult] = useState<{ status: keyof typeof feedback } | null>(null);
  useEffect(() => {
    if (!result) return;
    const timeout = window.setTimeout(() => setResult(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [result]);
  const saved = result && result.status !== 'invalid';

  return (
    <>
      <button type="button" className={className + ' notebook-save'} aria-label="Save scene" title={result ? feedback[result.status] : 'Save scene'}
        onClick={() => setResult({ status: saveScene(link()) })}>
        <span aria-hidden="true">{saved ? '✓' : '◇'}</span><span>{saved ? 'Saved' : 'Save scene'}</span>
      </button>
      <span className="sr-only" role="status">{result && feedback[result.status]}</span>
    </>
  );
};
