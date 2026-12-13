import { expect, test } from '@playwright/test';
import { cloudFrameUrl, latestCloudFrames } from '../src/utils/observedEarth';
import { supplyTestTextures } from './support/textures';

const visiblePng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFUlEQVR4nGPsufPmPwMDAwMTiABhADMIA1c6K0RmAAAAAElFTkSuQmCC', 'base64');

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
      body: visiblePng }));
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

test('switches satellite footprints on one globe and skips transparent frames', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(new Date('2026-12-12T12:00:00Z'));
  const published = [
    { layer: 'GOES-East_ABI_Band13_Clean_Infrared', start: '11:00', end: '11:20' },
    { layer: 'GOES-West_ABI_Band13_Clean_Infrared', start: '10:00', end: '10:20' },
    { layer: 'Himawari_AHI_Band13_Clean_Infrared', start: '09:00', end: '09:20' },
  ];
  const emptyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAC0lEQVR4nGNgQAcAABIAAXfx+gAAAAAASUVORK5CYII=', 'base64');
  await page.route('https://gibs.earthdata.nasa.gov/**', (route) => {
    const url = new URL(route.request().url());
    const headers = { 'Access-Control-Allow-Origin': '*' };
    if (url.pathname.endsWith('.xml')) {
      const feed = published.find(({ layer }) => url.pathname.includes(layer));
      return route.fulfill({ contentType: 'application/xml', headers,
        body: '<Domains><DimensionDomain><Domain>2026-12-12T' + feed?.start + ':00Z/2026-12-12T' + feed?.end + ':00Z/PT10M</Domain></DimensionDomain></Domains>' });
    }
    const empty = url.searchParams.get('LAYERS') === published[1].layer && url.searchParams.get('TIME')?.includes('10:20');
    return route.fulfill({ contentType: 'image/png', headers, body: empty ? emptyPng : visiblePng });
  });

  await page.goto('/?view=observed-earth&date=2026-01-01T04:35:00Z&play=0');
  await expect(page.getByText('2026-12-12 11:20:00 UTC')).toBeVisible();
  const globe = page.locator('.observed-earth-globe canvas');
  await globe.evaluate((element) => element.setAttribute('data-test-canvas', 'same'));
  await page.getByRole('button', { name: /GOES-West/ }).click();
  await expect(page.getByRole('button', { name: /GOES-West/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('2026-12-12 10:10:00 UTC')).toBeVisible();
  await expect(page.getByText('2026-12-12 10:20:00 UTC')).toHaveCount(0);
  await page.getByRole('button', { name: /Himawari-9/ }).click();
  await expect(page.getByText('2026-12-12 09:20:00 UTC')).toBeVisible();
  await expect(page.getByText('Japan Meteorological Agency AHI', { exact: false })).toBeVisible();
  await expect(page.getByText('2026-01-01 04:35:00 UTC')).toBeVisible();
  await expect(globe).toHaveAttribute('data-test-canvas', 'same');

  const opacity = page.getByRole('slider', { name: 'Layer opacity' });
  await opacity.fill('0.35');
  await page.getByRole('button', { name: 'Share experience' }).click();
  const link = await page.getByRole('textbox', { name: 'Experience link' }).inputValue();
  await page.goto(link);
  await expect(page.getByRole('button', { name: /Himawari-9/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(opacity).toHaveValue('0.35');
  await expect(page.getByText('2026-01-01 04:35:00 UTC')).toBeVisible();
});
