import { useId, useRef, useState } from 'react';
import { useTime, type ViewMode } from '../../hooks/useTime';

const experiences: readonly {
  mode: ViewMode;
  name: string;
  description: string;
  category: 'Solar system' | 'Observing' | 'Space and time';
  mark: string;
  color: string;
  keywords?: string;
}[] = [
  { mode: 'solar-system', name: 'Orbit', description: 'Travel from the Sun to planets, moons and missions.', category: 'Solar system', mark: '◌', color: '#347d99' },
  { mode: 'observed-earth', name: 'Observed Earth', description: 'Watch recent GOES-East infrared satellite imagery.', category: 'Solar system', mark: '◉', color: '#3e9b91', keywords: 'cloud weather live' },
  { mode: 'mars-horizon', name: 'Mars horizon', description: 'Look for Earth and the Moon from Gale Crater.', category: 'Solar system', mark: '◠', color: '#c48167', keywords: 'curiosity rover mastcam' },
  { mode: 'lunar-terrain', name: 'Lunar terrain', description: 'Read elevation and lighting across Tycho crater.', category: 'Solar system', mark: '◔', color: '#929ebe', keywords: 'moon atlas lola' },
  { mode: 'world-comparison', name: 'World comparison', description: 'Compare globes at a common physical scale.', category: 'Solar system', mark: '◍', color: '#4b89c1', keywords: 'size gravity diameter day' },
  { mode: 'observer-sky', name: 'Observer sky', description: 'Find what is above your horizon and plan tonight.', category: 'Observing', mark: '✳', color: '#7368bb', keywords: 'location planets stargazing' },
  { mode: 'augmented-sky', name: 'Augmented sky', description: 'Align the live sky with the direction of your phone.', category: 'Observing', mark: '⌖', color: '#796fbb', keywords: 'ar camera compass' },
  { mode: 'jupiter-telescope', name: 'Jupiter telescope', description: 'Watch the Galilean moons pass Jupiter and cast shadows.', category: 'Observing', mark: '◒', color: '#bb8c65', keywords: 'io europa ganymede callisto transit occultation' },
  { mode: 'eclipse-replay', name: '2027 eclipse planner', description: 'Compare locations, then replay totality from orbit or the ground.', category: 'Observing', mark: '◕', color: '#caa66e', keywords: 'sun moon eclipse date event map' },
  { mode: 'apophis-flyby', name: 'Apophis flyby', description: 'Follow the asteroid’s predicted close approach to Earth in 2029.', category: 'Space and time', mark: '↝', color: '#c7a367', keywords: 'near earth asteroid flyby geostationary asteroid 99942' },
  { mode: 'light-travel', name: 'Light travel', description: 'Follow signals from the Sun, Mars or Voyager 2.', category: 'Space and time', mark: '⟶', color: '#c6a567', keywords: 'spacecraft light speed delay' },
  { mode: 'stellar-neighborhood', name: 'Stellar neighborhood', description: 'See the Big Dipper and nearby stars at their measured distances.', category: 'Space and time', mark: '✧', color: '#6e9bd7', keywords: 'gaia hipparcos parallax constellation' },
];

const categories = ['Solar system', 'Observing', 'Space and time'] as const;

export const ExperienceLibrary = ({ onChoose }: { onChoose: (mode: ViewMode) => void }) => {
  const { viewMode } = useTime();
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const titleId = useId();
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
      </dialog>
    </>
  );
};
