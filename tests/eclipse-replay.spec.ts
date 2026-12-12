import { expect, test } from '@playwright/test';
import { getEclipseVectors, getGlobalReplayEclipse, getShadowCenter } from '../src/utils/eclipseReplay';
import { mapCoordinates } from '../src/utils/planetOrientation';
import { supplyTestTextures } from './support/textures';

test('places the eclipse peak near the NASA reference location', () => {
  const peak = getGlobalReplayEclipse().peak.date;
  const { moon, sun } = getEclipseVectors(peak);
  const center = getShadowCenter(sun, moon);
  expect(Math.abs(peak.getTime() - Date.parse('2027-08-02T10:06:38Z'))).toBeLessThan(12_000);
  expect(center).not.toBeNull();
  const coordinates = mapCoordinates(center!);
  expect(Math.abs(coordinates.latitude - 25.505)).toBeLessThan(0.35);
  expect(Math.abs(coordinates.longitude - 33.183)).toBeLessThan(0.35);
});

test('keeps the replay instant when switching between space and the ground', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2027-08-01T10:00:00Z&play=0');
  await page.getByRole('button', { name: 'Events', exact: true }).click();
  await page.getByRole('button', { name: /Replay the 2027 total solar eclipse/ }).click();
  await expect(page.getByRole('heading', { name: 'Total solar eclipse' })).toBeVisible();
  await expect(page.getByText('100.0%', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Totality begins/ }).click();
  const time = page.getByLabel('Replay time');
  const instant = '10:01:55 UTC';
  await expect(time).toHaveAttribute('aria-valuetext', instant);
  await page.getByRole('button', { name: 'From the ground' }).click();
  await expect(page.getByRole('img', { name: /disks from Luxor/ })).toBeVisible();
  await expect(time).toHaveAttribute('aria-valuetext', instant);
  await page.getByLabel('Observer location').selectOption({ label: 'Amsterdam' });
  await expect(page.getByText('37.8%', { exact: true })).toBeVisible();
  await expect(time).toHaveAttribute('aria-valuetext', instant);
});
