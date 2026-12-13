import { expect, test } from '@playwright/test';
import { Body, Observer } from 'astronomy-engine';
import { getHorizontalPosition } from '../src/utils/observerSky';
import { getPlanetVisibility } from '../src/utils/planetVisibility';
import { getObservingNight } from '../src/utils/tonight';

const amsterdam = { latitude: 52.3676, longitude: 4.9041, timeZone: 'Europe/Amsterdam' };
const request = { location: amsterdam, year: 2027, target: Body.Saturn, darkness: 'astronomical' as const };

test('samples a local year and selects a peak below the geometric darkness threshold', () => {
  const { nights, bestIndex } = getPlanetVisibility(request);
  expect(nights).toHaveLength(53);
  expect(new Date(nights[0].noon).toISOString()).toBe('2027-01-01T11:00:00.000Z');
  expect(nights[bestIndex].best?.altitude).toBeGreaterThan(35);
  expect(nights[bestIndex].best?.altitude).toBeLessThan(80);
  const best = nights[bestIndex].best!;
  const sun = getHorizontalPosition(Body.Sun, new Date(best.timestamp), new Observer(amsterdam.latitude, amsterdam.longitude, 0), false);
  expect(sun.altitude).toBeLessThanOrEqual(-18);
  expect(getObservingNight(new Date(best.timestamp), request.location.timeZone)).toBe(nights[bestIndex].noon);

  const tromsø = { latitude: 69.65, longitude: 18.96, timeZone: 'Europe/Oslo' };
  const polar = getPlanetVisibility({ ...request, location: tromsø });
  expect(polar.nights.filter(({ month }) => month === 5).every(({ darkHours, best }) => darkHours === 0 && best === null)).toBe(true);
});

test('plots a city calendar, changes darkness, and opens an exact Sky instant', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?view=planet-visibility&date=2027-06-03T19:00:00Z&play=0');
  await page.getByLabel('Preview a city').selectOption({ label: 'Amsterdam' });
  await expect(page.getByRole('img', { name: 'Saturn altitude across the year' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Planet', exact: true }).selectOption('jupiter');
  await page.getByRole('combobox', { name: 'Darkness', exact: true }).selectOption('astronomical');
  await expect(page.getByRole('img', { name: 'Jupiter altitude across the year' })).toBeVisible();

  await page.getByRole('button', { name: 'Highest night of the year' }).click();
  await page.getByRole('button', { name: 'Share experience' }).click();
  const link = new URL(await page.getByRole('textbox', { name: 'Experience link' }).inputValue());
  expect(link.searchParams.get('body')).toBe('jupiter');
  expect(link.searchParams.has('latitude')).toBe(false);

  await page.getByRole('button', { name: 'Open this instant in Sky' }).click();
  await expect(page.getByRole('heading', { name: 'Tonight from here' })).toBeVisible();
  await expect(page.getByLabel('Altitude chart target')).toHaveValue('jupiter');
  await expect(page.getByRole('region', { name: 'Simulation timeline' }).locator('time')).toHaveAttribute('datetime', link.searchParams.get('date')!);
});
