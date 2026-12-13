import { expect, test } from '@playwright/test';
import { getLocalNoon, getTonightPlan } from '../src/utils/tonight';
import { supplyTestTextures } from './support/textures';

test('anchors observing nights to the local calendar across daylight saving', () => {
  const location = { latitude: 52.3676, longitude: 4.9041, timeZone: 'Europe/Amsterdam' };
  const noon = getLocalNoon(new Date('2027-03-27T18:00:00Z'), location.timeZone);
  const plan = getTonightPlan(noon, location);
  expect(new Date(noon).toISOString()).toBe('2027-03-27T11:00:00.000Z');
  expect(plan.end - plan.start).toBe(23 * 3_600_000);
  expect(plan.targets.filter(({ best }) => best).length).toBeGreaterThan(0);
});

test('links the observing chart to the horizon on a narrow screen', async ({ page }) => {
  await supplyTestTextures(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?date=2026-12-12T18:00:00Z&body=earth&play=0');
  await page.getByRole('button', { name: 'Details', exact: true }).click();
  await page.getByLabel('Pin a city').selectOption({ label: 'Amsterdam' });
  await page.getByRole('button', { name: 'View sky from here' }).click();
  const planner = page.getByRole('region', { name: 'Tonight from here' });
  await expect(planner).toBeVisible();
  await planner.getByLabel('Altitude chart target').selectOption({ label: 'Jupiter' });
  await expect(planner.getByRole('img', { name: 'Jupiter altitude through the night' })).toBeVisible();
  await planner.getByRole('button', { name: 'Best time' }).click();
  await expect(page.getByText(/^Jupiter · altitude/)).toBeVisible();
  const timeline = page.getByRole('region', { name: 'Simulation timeline' });
  await expect(timeline.locator('time')).not.toHaveAttribute('datetime', '2026-12-12T18:00:00.000Z');
  const instant = await timeline.locator('time').getAttribute('datetime');
  await planner.getByRole('button', { name: 'Open Jupiter telescope' }).click();
  await page.getByRole('button', { name: 'Open instant in Sky' }).click();
  await expect(timeline.locator('time')).toHaveAttribute('datetime', instant!);
  await expect(planner.getByLabel('Altitude chart target')).toHaveValue('jupiter');
});
