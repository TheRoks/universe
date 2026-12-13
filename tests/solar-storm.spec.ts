import { expect, test } from '@playwright/test';
import { serveNoaaKp } from '../server/noaaKp.js';
import { readRecentKp, stormEvents, stormKp } from '../src/data/solarStorm';

test('keeps observations chronological and preserves the definitive Kp intervals', () => {
  expect(stormEvents.map(({ time }) => time)).toEqual([...stormEvents].map(({ time }) => time).sort((a, b) => a - b));
  expect(stormKp).toHaveLength(16);
  expect(stormKp.filter(({ value }) => value === 9).map(({ start }) => new Date(start).toISOString())).toEqual([
    '2024-05-11T00:00:00.000Z', '2024-05-11T09:00:00.000Z',
  ]);
  expect(readRecentKp([['time_tag', 'Kp'], ['2024-05-11 00:00:00.000', '9.00'], ['2024-05-10 21:00:00.000', '8.67']])).toEqual({ time: Date.UTC(2024, 4, 11), value: 9 });
  expect(readRecentKp([['2024-05-11 00:00:00.000', '']])).toBeNull();
  expect(readRecentKp([
    { time_tag: '2026-12-13T03:00:00', Kp: 0.33, a_running: 2, station_count: 7 },
    { time_tag: '2026-12-13T06:00:00', Kp: 0, a_running: 0, station_count: 8 },
    { time_tag: '2026-12-13T09:00:00', Kp: null },
  ])).toEqual({ time: Date.UTC(2026, 11, 13, 6), value: 0 });
});

test('serves the fixed NOAA feed and returns an explicit upstream error', async () => {
  const request = new Request('https://orbital.test/api/noaa-kp?url=https://other.example/');
  const response = await serveNoaaKp(request, async (source: string) => {
    expect(source).toBe('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json');
    return Response.json([{ time_tag: '2026-12-13T06:00:00', Kp: 0 }]);
  });
  expect(response.status).toBe(200);
  expect(readRecentKp(await response.json())?.value).toBe(0);
  expect((await serveNoaaKp(request, async () => new Response(null, { status: 503 }))).status).toBe(502);
  expect((await serveNoaaKp(new Request(request.url, { method: 'POST' }))).status).toBe(405);
});

test('scrubs the Gannon storm and keeps recent NOAA estimates separate', async ({ page }) => {
  await page.route('**/api/noaa-kp', (route) => route.fulfill({ json: [{ time_tag: '2026-12-13T12:00:00', Kp: 1.33, a_running: 5, station_count: 8 }] }));
  await page.goto('/?view=solar-storm');
  await page.getByRole('button', { name: /Aurora seen from orbit/ }).click();
  await expect(page.getByRole('slider', { name: /Replay time/ })).toHaveAttribute('aria-valuetext', /08:20 UTC/);
  await page.getByRole('button', { name: 'Load NOAA estimate' }).click();
  await expect(page.getByText('1.33', { exact: true })).toBeVisible();
  await expect(page.getByRole('slider', { name: /Replay time/ })).toHaveAttribute('aria-valuetext', /08:20 UTC/);
});
