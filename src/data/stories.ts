export interface StoryStep {
  title: string;
  narration: string;
  targetBody: string;
  cameraTarget: string;
  simulationDate: string;
  rate: number;
  durationMs: number;
  overlays?: { labels?: boolean; constellations?: boolean };
}

export interface AstronomicalStory {
  id: string;
  title: string;
  summary: string;
  steps: StoryStep[];
}

export const stories: AstronomicalStory[] = [
  {
    id: 'solar-system-neighborhood',
    title: 'A Tour of Our Neighborhood',
    summary: 'Travel from the Sun through the inner and outer planets to two dwarf planets.',
    steps: [
      { title: 'A star and its system', narration: 'The Sun holds most of the solar system’s mass. This scene shows the bodies in a shared view, with sizes and distances adjusted so the system fits on screen.', targetBody: 'sun', cameraTarget: 'sun', simulationDate: '2026-09-28T00:00:00.000Z', rate: 0, durationMs: 14000, overlays: { labels: true, constellations: false } },
      { title: 'The inner planets', narration: 'Mercury, Venus, Earth, and Mars orbit inside the asteroid belt. Their apparent spacing here is not to scale.', targetBody: 'earth', cameraTarget: 'earth', simulationDate: '2026-09-28T00:00:00.000Z', rate: 0, durationMs: 14000, overlays: { labels: true, constellations: false } },
      { title: 'Earth and its Moon', narration: 'The Moon is shown on an enlarged, simplified orbit so its motion is visible. Its position and physical scale use different models.', targetBody: 'moon', cameraTarget: 'moon', simulationDate: '2026-09-28T00:00:00.000Z', rate: 0, durationMs: 14000, overlays: { labels: true, constellations: false } },
      { title: 'The giant planets', narration: 'Jupiter and Saturn dominate the outer planetary region. Uranus and Neptune orbit farther out still.', targetBody: 'jupiter', cameraTarget: 'jupiter', simulationDate: '2026-09-28T00:00:00.000Z', rate: 0, durationMs: 14000, overlays: { labels: true, constellations: false } },
      { title: 'Dwarf planets', narration: 'Ceres and Eris are selectable dwarf planets in this scene. Their paths are illustrative circular orbits, not precision ephemerides.', targetBody: 'eris', cameraTarget: 'eris', simulationDate: '2026-09-28T00:00:00.000Z', rate: 0, durationMs: 14000, overlays: { labels: true, constellations: false } }
    ]
  },
  {
    id: 'eclipse-geometry',
    title: 'Solar Eclipse Geometry',
    summary: 'Use the 2024-04-08 eclipse date to discuss the Sun–Earth–Moon alignment and model limits.',
    steps: [
      { title: 'The Sun', narration: 'A solar eclipse occurs when the Moon passes between Earth and the Sun. The scene is Sun-centered, and distances are compressed for navigation.', targetBody: 'sun', cameraTarget: 'sun', simulationDate: '2024-04-08T18:00:00.000Z', rate: 0, durationMs: 15000, overlays: { labels: true, constellations: false } },
      { title: 'The Moon’s path', narration: 'The Moon’s plotted orbit is enlarged and circularized. This model can explain the arrangement, but it does not render an eclipse shadow or predict a local contact time.', targetBody: 'moon', cameraTarget: 'moon', simulationDate: '2024-04-08T18:00:00.000Z', rate: 0, durationMs: 15000, overlays: { labels: true, constellations: false } },
      { title: 'Earth as observer', narration: 'The eclipse was visible along only part of Earth. A global eclipse date does not tell whether the Sun was above the horizon at a particular location.', targetBody: 'earth', cameraTarget: 'earth', simulationDate: '2024-04-08T18:00:00.000Z', rate: 0, durationMs: 15000, overlays: { labels: true, constellations: false } }
    ]
  },
  {
    id: 'small-worlds',
    title: 'Small Worlds, Long Orbits',
    summary: 'Compare the asteroid-belt dwarf planet Ceres with distant Eris.',
    steps: [
      { title: 'Ceres in the asteroid belt', narration: 'Ceres is the largest object in the asteroid belt and the closest dwarf planet to the Sun. This repository currently uses a circular, approximate path for it.', targetBody: 'ceres', cameraTarget: 'ceres', simulationDate: '2026-09-28T00:00:00.000Z', rate: 0, durationMs: 15000, overlays: { labels: true, constellations: false } },
      { title: 'Eris beyond Neptune', narration: 'Eris is a distant dwarf planet with a long orbital period. The current scene path is an approximate circle, so use it to explore scale and location rather than predict an exact position.', targetBody: 'eris', cameraTarget: 'eris', simulationDate: '2026-09-28T00:00:00.000Z', rate: 0, durationMs: 15000, overlays: { labels: true, constellations: false } }
    ]
  }
];
