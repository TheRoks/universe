import { expect, test } from '@playwright/test';
import { eclipsePath } from '../src/data/eclipse2027Path';
import { supplyTestTextures } from './support/textures';

test('contains both published limits of the totality path', () => {
  expect(eclipsePath.length).toBeGreaterThan(90);
  expect(eclipsePath[0][5]).toBeCloseTo(-44.4767, 3);
  expect(eclipsePath[eclipsePath.length - 1][5]).toBeCloseTo(90.4417, 3);
});

test('compares locations, exports a calendar event, and opens pin peak on the ground', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2027-08-01T10:00:00Z&play=0');
  await page.getByRole('button', { name: 'Events', exact: true }).click();
  await page.getByRole('button', { name: /Replay the 2027 total solar eclipse/ }).click();
  await page.getByRole('button', { name: 'Plan on map' }).click();
  await expect(page.getByRole('img', { name: /Map of the 2027 path/ })).toBeVisible();
  await page.getByLabel('Pin B', { exact: true }).check();
  await page.getByLabel('City preset').selectOption({ label: 'Amsterdam' });
  await expect(page.getByRole('heading', { name: 'B · Amsterdam' })).toBeVisible();
  await expect(page.getByText('37.8%', { exact: true })).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Calendar for pin A' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('orbital-eclipse-2027.ics');
  await page.getByRole('button', { name: 'View peak from pin B' }).click();
  await expect(page.getByRole('img', { name: /disks from Amsterdam/ })).toBeVisible();
  await page.getByRole('button', { name: 'Plan on map' }).click();
  await expect(page.getByRole('heading', { name: 'B · Amsterdam' })).toBeVisible();
});

test('shares the selected moment and site across map, ground and Orbit', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?view=eclipse-replay&date=2027-08-02T10:06:38Z&play=0');
  const replayTime = page.getByLabel('Replay time');
  await page.getByRole('button', { name: 'Plan on map' }).click();
  await page.getByLabel('Pin B', { exact: true }).check();
  await page.getByLabel('City preset').selectOption({ label: 'Amsterdam' });
  await page.getByRole('button', { name: 'View current instant from pin B' }).click();
  await expect(page.getByRole('img', { name: /disks from Amsterdam/ })).toBeVisible();
  await expect(replayTime).toHaveAttribute('aria-valuetext', '10:06:38 UTC');
  await page.getByRole('button', { name: 'Open instant in Orbit' }).click();
  const timeline = page.getByRole('region', { name: 'Simulation timeline' });
  await expect(timeline.locator('time')).toHaveAttribute('datetime', '2027-08-02T10:06:38.000Z');
  await expect(page).not.toHaveURL(/Amsterdam|latitude|longitude/);
  await timeline.getByRole('button', { name: /Amsterdam · 2027 solar eclipse/ }).click();
  await expect(page.getByLabel('Observer location').locator('option:checked')).toHaveText('Amsterdam');
  await expect(replayTime).toHaveAttribute('aria-valuetext', '10:06:38 UTC');
});
