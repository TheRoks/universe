import { expect, test } from '@playwright/test';
import { supplyTestTextures } from './support/textures';

test('downloads interactive views only when needed', async ({ page }) => {
  await supplyTestTextures(page);
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
  });

  await page.goto('/?view=jupiter-telescope&date=2026-12-12T07:38:31Z&play=0');
  await expect(page.getByRole('heading', { name: 'Jupiter through a telescope' })).toBeVisible();
  expect(scripts.some((path) => /\/JupiterTelescope[.-]/.test(path))).toBe(true);
  expect(scripts.filter((path) => /\/(?:Scene|three\.module|ObserverSky|InfoPanel|missionReplays|brightStars)[.-]/.test(path))).toEqual([]);

  scripts.length = 0;
  await page.goto('/?view=sky&live=1');
  await expect(page.getByLabel('Preview a city')).toBeVisible();
  expect(scripts.some((path) => /\/ObserverSky[.-]/.test(path))).toBe(true);
  expect(scripts.filter((path) => /\/(?:Scene|three\.module|brightStars)[.-]/.test(path))).toEqual([]);

  await page.getByRole('button', { name: 'Orbit', exact: true }).click();
  await expect(page.getByRole('main', { name: 'Solar system model' }).locator('canvas')).toBeVisible();
  expect(scripts.some((path) => /\/Scene[.-]/.test(path))).toBe(true);
});
