import type { ViewMode } from '../hooks/useTime';

export const experiences: readonly {
  mode: ViewMode;
  name: string;
  description: string;
  category: 'Solar system' | 'Observing' | 'Space and time';
  mark: string;
  color: string;
  keywords?: string;
}[] = [
  { mode: 'solar-system', name: 'Orbit', description: 'Travel from the Sun to planets, moons and missions.', category: 'Solar system', mark: '◌', color: '#347d99' },
  { mode: 'observed-earth', name: 'Observed Earth', description: 'Watch recent infrared imagery from three geostationary satellites.', category: 'Solar system', mark: '◉', color: '#3e9b91', keywords: 'cloud weather live' },
  { mode: 'mars-horizon', name: 'Mars horizon', description: 'Look for Earth and the Moon from Gale Crater.', category: 'Solar system', mark: '◠', color: '#c48167', keywords: 'curiosity rover mastcam' },
  { mode: 'mars-terrain', name: 'Olympus Mons', description: 'Measure the Martian shield volcano in 3D from MOLA elevations.', category: 'Solar system', mark: '◭', color: '#c27b58', keywords: 'mars mountain terrain caldera atlas altimetry' },
  { mode: 'lunar-terrain', name: 'Lunar terrain', description: 'Read elevation and lighting across Tycho crater.', category: 'Solar system', mark: '◔', color: '#929ebe', keywords: 'moon atlas lola' },
  { mode: 'world-comparison', name: 'World comparison', description: 'Compare globes at a common physical scale.', category: 'Solar system', mark: '◍', color: '#4b89c1', keywords: 'size gravity diameter day' },
  { mode: 'observer-sky', name: 'Observer sky', description: 'Find what is above your horizon and plan tonight.', category: 'Observing', mark: '✳', color: '#7368bb', keywords: 'location planets stargazing' },
  { mode: 'augmented-sky', name: 'Augmented sky', description: 'Align the live sky with the direction of your phone.', category: 'Observing', mark: '⌖', color: '#796fbb', keywords: 'ar camera compass' },
  { mode: 'moon-perspectives', name: 'One Moon, two horizons', description: 'Compare the Moon’s orientation at the same instant from two places on Earth.', category: 'Observing', mark: '◑', color: '#bda6dd', keywords: 'lunar phase libration hemisphere moon orientation' },
  { mode: 'planet-visibility', name: 'Planet visibility calendar', description: 'Find the best months and hours to see a planet from your location.', category: 'Observing', mark: '▥', color: '#6aaeb8', keywords: 'annual planner darkness twilight altitude season' },
  { mode: 'jupiter-telescope', name: 'Jupiter telescope', description: 'Watch the Galilean moons pass Jupiter and cast shadows.', category: 'Observing', mark: '◒', color: '#bb8c65', keywords: 'io europa ganymede callisto transit occultation' },
  { mode: 'eclipse-replay', name: 'Solar eclipse atlas', description: 'Compare locations and replay total and annular eclipses from orbit or the ground.', category: 'Observing', mark: '◕', color: '#caa66e', keywords: 'sun moon eclipse date event map 2024 2027 planner' },
  { mode: 'transit-explorer', name: 'Exoplanet transit', description: 'Scrub one measured transit of WASP-18 b and see the star dim.', category: 'Space and time', mark: '◉', color: '#f2ba76', keywords: 'exo planet tess wasp light curve transit photometry' },
  { mode: 'solar-storm', name: 'Solar storm replay', description: 'Follow the May 2024 eruptions, geomagnetic storm and aurora.', category: 'Space and time', mark: '✳', color: '#f0bc80', keywords: 'sun space weather aurora kp gannon' },
  { mode: 'apophis-flyby', name: 'Apophis flyby', description: 'Follow the predicted 2029 close approach from space or from a selected city.', category: 'Space and time', mark: '↝', color: '#c7a367', keywords: 'near earth asteroid flyby geostationary asteroid 99942' },
  { mode: 'light-travel', name: 'Light travel', description: 'Follow signals from the Sun, Mars or Voyager 2.', category: 'Space and time', mark: '⟶', color: '#c6a567', keywords: 'spacecraft light speed delay' },
  { mode: 'stellar-neighborhood', name: 'Stellar neighborhood', description: 'See the Big Dipper and nearby stars at their measured distances.', category: 'Space and time', mark: '✧', color: '#6e9bd7', keywords: 'gaia hipparcos parallax constellation' },
];
