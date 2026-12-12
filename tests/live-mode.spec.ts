import { expect, test } from '@playwright/test';
import { supplyTestTextures } from './support/textures';

const simulatedDate = '2000-01-01T12:00:00.000Z';
const liveStart = '2026-12-12T08:30:00.000Z';
const later = '2026-12-12T08:31:00.000Z';

test('follows the device clock in Orbit and Sky and shares a live link', async ({ page }) => {
  await supplyTestTextures(page);
  await page.clock.setFixedTime(new Date(liveStart));
  await page.goto(`/?date=${simulatedDate}&play=0&rate=12`);
  const timeline = page.getByRole('region', { name: 'Simulation timeline' });
  const clock = timeline.locator('time');
  const live = timeline.getByRole('button', { name: 'Live mode' });
  await expect(clock).toHaveAttribute('datetime', simulatedDate);

  await live.click();
  await expect(live).toHaveAttribute('aria-pressed', 'true');
  await expect(clock).toHaveAttribute('datetime', liveStart);
  await expect(timeline.getByRole('button', { name: 'Play simulation' })).toBeDisabled();
  await expect(page).toHaveURL(/[?&]live=1(&|$)/);

  await page.getByRole('button', { name: 'Sky', exact: true }).click();
  await expect(page).toHaveURL(/[?&]view=sky(&|$)/);
  await page.clock.setFixedTime(new Date(later));
  await expect(clock).toHaveAttribute('datetime', later);
  await timeline.getByRole('button', { name: 'Copy shareable scene link' }).click();
  const shared = new URL(await timeline.getByRole('textbox', { name: 'Shareable scene URL' }).inputValue());
  expect(shared.searchParams.get('live')).toBe('1');
  expect(shared.searchParams.has('date')).toBe(false);

  await page.goBack();
  await expect(page.getByRole('button', { name: 'Orbit', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(live).toHaveAttribute('aria-pressed', 'true');
  await page.goBack();
  await expect(live).toHaveAttribute('aria-pressed', 'false');
  await expect(clock).toHaveAttribute('datetime', simulatedDate);
  await page.goForward();
  await expect(live).toHaveAttribute('aria-pressed', 'true');
  await expect(clock).toHaveAttribute('datetime', later);
  await page.goForward();
  await expect(page.getByRole('button', { name: 'Sky', exact: true })).toHaveAttribute('aria-pressed', 'true');

  await live.click();
  await expect(live).toHaveAttribute('aria-pressed', 'false');
  await expect(timeline.getByRole('slider', { name: 'Simulation speed' })).toHaveValue('12');
  await page.clock.setFixedTime(new Date('2026-12-12T08:33:00.000Z'));
  await expect(clock).toHaveAttribute('datetime', later);
});

test('opens live links at the current time and leaves live mode when a date is chosen', async ({ page }) => {
  await supplyTestTextures(page);
  await page.clock.setFixedTime(new Date(liveStart));
  await page.goto(`/?live=1&date=${simulatedDate}&play=1`);
  const timeline = page.getByRole('region', { name: 'Simulation timeline' });
  const clock = timeline.locator('time');
  const live = timeline.getByRole('button', { name: 'Live mode' });
  await expect(live).toHaveAttribute('aria-pressed', 'true');
  await expect(clock).toHaveAttribute('datetime', liveStart);

  await timeline.getByLabel('Choose simulation date').fill('2030-07-14');
  await expect(live).toHaveAttribute('aria-pressed', 'false');
  await expect(clock).toHaveAttribute('datetime', '2030-07-14T08:30:00.000Z');
});
