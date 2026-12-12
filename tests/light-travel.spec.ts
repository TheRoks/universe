import { expect, test } from '@playwright/test';
import { getLightTravel, voyagerEncounter } from '../src/utils/lightTravel';
import { supplyTestTextures } from './support/textures';

test('solves Earth reception and departure consistently within the sample window', () => {
  const sun = getLightTravel('sun', Date.UTC(2026, 11, 12, 12), 'emission')!;
  expect(sun.oneWayMs / 1000).toBeGreaterThan(480);
  expect(sun.oneWayMs / 1000).toBeLessThan(510);
  expect(sun.roundTripMs! / sun.oneWayMs).toBeCloseTo(2, 4);
  const flyby = getLightTravel('voyager2', voyagerEncounter, 'emission')!;
  const reverse = getLightTravel('voyager2', flyby.receivedAt, 'reception')!;
  expect(flyby.oneWayMs / 3_600_000).toBeGreaterThan(3.8);
  expect(flyby.oneWayMs / 3_600_000).toBeLessThan(4.5);
  expect(Math.abs(reverse.emittedAt - voyagerEncounter)).toBeLessThan(2);
  expect(getLightTravel('voyager2', Date.UTC(1960, 0), 'emission')).toBeNull();
});

test('follows Voyager from the flyby into Light Travel and opens the reception instant in Orbit', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=1989-08-25T03:56:36Z&body=voyager2&play=0');
  await page.getByRole('button', { name: /Follow Voyager/ }).click();
  await expect(page.getByRole('heading', { name: 'Light travel' })).toBeVisible();
  await expect(page.getByLabel('Signal source')).toHaveValue('voyager2');
  await expect(page.getByText('1989-08-25 03:56:36 UTC').first()).toBeVisible();
  await page.getByRole('slider', { name: 'Signal progress' }).fill('1');
  const end = await page.locator('.light-playback time').getAttribute('datetime');
  await page.getByRole('button', { name: 'At Earth reception' }).click();
  await page.getByRole('button', { name: 'Inspect position in Orbit' }).click();
  await expect(page.getByRole('region', { name: 'Simulation timeline' }).locator('time')).toHaveAttribute('datetime', end!);
});
