import { expect, test } from '@playwright/test';
import { readRecentKp, stormEvents, stormKp } from '../src/data/solarStorm';

test('keeps observations chronological and preserves the definitive Kp intervals', () => {
  expect(stormEvents.map(({ time }) => time)).toEqual([...stormEvents].map(({ time }) => time).sort((a, b) => a - b));
  expect(stormKp).toHaveLength(16);
  expect(stormKp.filter(({ value }) => value === 9).map(({ start }) => new Date(start).toISOString())).toEqual([
    '2024-05-11T00:00:00.000Z', '2024-05-11T09:00:00.000Z',
  ]);
  expect(readRecentKp([['time_tag', 'Kp'], ['2024-05-11 00:00:00.000', '9.00'], ['2024-05-10 21:00:00.000', '8.67']])).toEqual({ time: Date.UTC(2024, 4, 11), value: 9 });
  expect(readRecentKp([['2024-05-11 00:00:00.000', '']])).toBeNull();
});

test('scrubs the Gannon storm and keeps recent NOAA estimates separate', async ({ page }) => {
  await page.route('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', (route) => route.fulfill({ json: [['2026-12-13 12:00:00.000', '1.33']] }));
  await page.goto('/?view=solar-storm');
  await page.getByRole('button', { name: /Aurora seen from orbit/ }).click();
  await expect(page.getByRole('slider', { name: /Replay time/ })).toHaveAttribute('aria-valuetext', /08:20 UTC/);
  await page.getByRole('button', { name: 'Load NOAA estimate' }).click();
  await expect(page.getByText('1.33', { exact: true })).toBeVisible();
  await expect(page.getByRole('slider', { name: /Replay time/ })).toHaveAttribute('aria-valuetext', /08:20 UTC/);
});
