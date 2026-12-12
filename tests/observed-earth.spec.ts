import { expect, test } from '@playwright/test';
import { cloudFrameUrl, latestCloudFrames } from '../src/utils/observedEarth';
import { supplyTestTextures } from './support/textures';

test('uses only published satellite frames and skips a missing interval', () => {
  const intervals = ['2026-12-12T10:00:00Z/2026-12-12T10:20:00Z/PT10M', '2026-12-12T10:40:00Z/2026-12-12T11:00:00Z/PT10M'];
  const times = latestCloudFrames(intervals, Date.parse('2026-12-12T10:55:00Z'), 3);
  expect(times.map((time) => new Date(time).toISOString().slice(11, 16))).toEqual(['10:20', '10:40', '10:50']);
  expect(new URL(cloudFrameUrl(times[0])).searchParams.get('TIME')).toBe('2026-12-12T10:20:00Z');
});

test('scrubs observed frames while the model clock stays fixed', async ({ page }) => {
  await supplyTestTextures(page);
  await page.clock.setFixedTime(new Date('2026-12-12T12:00:00Z'));
  await page.route('https://gibs.earthdata.nasa.gov/**', (route) => route.request().url().endsWith('.xml')
    ? route.fulfill({ contentType: 'application/xml', headers: { 'Access-Control-Allow-Origin': '*' },
      body: '<Domains><DimensionDomain><Domain>2026-12-12T10:00:00Z/2026-12-12T10:50:00Z/PT10M</Domain></DimensionDomain></Domains>' })
    : route.fulfill({ contentType: 'image/png', headers: { 'Access-Control-Allow-Origin': '*' },
      body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVR4nGNoAAIGCAsAFQ4GAZsasSsAAAAASUVORK5CYII=', 'base64') }));
  await page.goto('/?date=2026-12-12T12:00:00Z&body=earth&play=0');
  await page.getByRole('button', { name: 'View satellite observations' }).click();
  await expect(page.getByRole('heading', { name: 'Observed Earth' })).toBeVisible();
  const frames = page.getByRole('slider', { name: 'Observation frame' });
  await expect(frames).toBeEnabled();
  await expect(page.getByText('2026-12-12 10:50:00 UTC')).toBeVisible();
  await frames.fill('0');
  await expect(page.getByText('2026-12-12 10:00:00 UTC')).toBeVisible();
  await expect(page.getByText('2026-12-12 12:00:00 UTC')).toBeVisible();
});
