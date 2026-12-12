import { expect, test } from '@playwright/test';
import { getJupiterTelescope, upcomingJupiterEvents } from '../src/utils/jupiterTelescope';
import { supplyTestTextures } from './support/textures';

test('matches JPL’s apparent Jupiter diameter and finds distinct Galilean events', () => {
  const instant = Date.UTC(2026, 11, 12);
  const scene = getJupiterTelescope(new Date(instant));
  // JPL Horizons object 599 from 500@399, quantity 13, 2026-Dec-12 00:00 UTC.
  expect(Math.abs(scene.diskRadius * 2 - 40.49697)).toBeLessThan(0.06);
  const events = upcomingJupiterEvents(instant);
  expect(events.some(({ kind, begins }) => kind === 'shadow' && begins)).toBe(true);
  expect(events.some(({ kind }) => kind === 'transit')).toBe(true);
  expect(events.some(({ kind }) => kind === 'occultation')).toBe(true);
});

test('sets the telescope field and opens a moon event at the same instant in Orbit', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T00:00:00Z&body=jupiter&play=0');
  await page.getByRole('button', { name: 'Open Jupiter telescope' }).click();
  await expect(page.getByRole('heading', { name: 'Jupiter through a telescope' })).toBeVisible();
  await page.getByRole('slider', { name: 'Telescope field of view' }).fill('3');
  await expect(page.getByText('Field of view · 3′')).toBeVisible();
  const event = page.getByRole('button', { name: /Shadow transit begins/i }).first();
  const instant = await event.locator('time').getAttribute('datetime');
  await event.click();
  await page.getByRole('button', { name: 'Open instant in Orbit' }).click();
  await expect(page.getByRole('region', { name: 'Simulation timeline' }).locator('time')).toHaveAttribute('datetime', instant!);
});
