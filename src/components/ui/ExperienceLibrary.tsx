import { useId, useRef, useState, useSyncExternalStore } from 'react';
import { useTime, type ViewMode } from '../../hooks/useTime';
import { experiences } from '../../data/experiences';
import { getSavedScenes, removeSavedScene, subscribeToSavedScenes } from '../../utils/savedScenes';

const categories = ['Solar system', 'Observing', 'Space and time'] as const;

export const ExperienceLibrary = ({ onChoose }: { onChoose: (mode: ViewMode) => void }) => {
  const { viewMode } = useTime();
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const savedScenesButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const savedScenes = useSyncExternalStore(subscribeToSavedScenes, getSavedScenes);
  const [showSaved, setShowSaved] = useState(false);
  const [query, setQuery] = useState('');
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = experiences.filter(({ name, category, description, keywords }) => {
    const text = `${name} ${category} ${description} ${keywords ?? ''}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });

  return (
    <>
      <button type="button" className="subtle-button experience-trigger" aria-haspopup="dialog" aria-label="Experiences" title="Experiences"
        onClick={() => {
          setShowSaved(false);
          setQuery('');
          dialog.current?.showModal();
          search.current?.focus();
        }}>
        <span className="experience-trigger-icon" aria-hidden="true">▦</span><span className="experience-trigger-text">Experiences</span>
      </button>
      <dialog ref={dialog} className="experience-library" aria-labelledby={titleId}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.currentTarget.close();
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
            event.currentTarget.close();
          }
        }}>
        <header className="experience-library-header">
          <h2 id={titleId}>Experiences</h2>
          <button type="button" className="icon-button" aria-label="Close experiences" onClick={() => dialog.current?.close()}>×</button>
        </header>
        <div className="experience-library-switch" role="group" aria-label="Experience library">
          <button type="button" className="subtle-button" aria-pressed={!showSaved} onClick={() => setShowSaved(false)}>Browse</button>
          <button type="button" className="subtle-button" ref={savedScenesButton} aria-pressed={showSaved} onClick={() => setShowSaved(true)}>Saved scenes{savedScenes.length ? ' (' + savedScenes.length + ')' : ''}</button>
        </div>
        {showSaved ? (
          <section aria-label="Saved scenes">
            <p className="source-note">Saved scenes reopen at their recorded UTC time. Your list lives in this browser.</p>
            {savedScenes.length ? (
              <ul className="saved-scene-list">
                {savedScenes.map(({ href, timestamp, name }) => (
                  <li key={href}>
                    <a className="saved-scene-link" href={href}>
                      <strong>{name}</strong>
                      <time dateTime={timestamp}>{timestamp.slice(0, 19).replace('T', ' ')} UTC</time>
                    </a>
                    <button className="icon-button" type="button" aria-label={`Remove saved ${name} from ${timestamp.slice(0, 16).replace('T', ' ')} UTC`} onClick={() => {
                      savedScenesButton.current?.focus();
                      removeSavedScene(href);
                    }}>×</button>
                  </li>
                ))}
              </ul>
            ) : <p className="empty-search">Use Save scene next to the share controls to keep an instant here.</p>}
          </section>
        ) : (
          <>
            <label className="experience-search">
              <span className="sr-only">Search experiences</span>
              <input ref={search} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find an experience…" />
            </label>
            <p className="sr-only" role="status">{matches.length} {matches.length === 1 ? 'experience' : 'experiences'} found.</p>
            {matches.length === 0 && <p className="empty-search">No matching experiences.</p>}
            {categories.map((category) => {
              const entries = matches.filter((experience) => experience.category === category);
              if (!entries.length) return null;
              return (
                <section key={category} className="experience-group">
                  <h3>{category}</h3>
                  <ul>
                    {entries.map(({ name, description, mode, mark, color }) => (
                      <li key={mode}>
                        <button className="experience-card" type="button" aria-current={mode === viewMode ? 'true' : undefined}
                          onClick={() => { dialog.current?.close(); onChoose(mode); }}>
                          <span className="experience-mark" aria-hidden="true" style={{ color }}>{mark}</span>
                          <span><strong>{name}</strong><span>{description}</span></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}
      </dialog>
    </>
  );
};
