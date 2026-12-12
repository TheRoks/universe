import { expect, test } from '@playwright/test';
import { getCatalogBody } from '../src/data/bodyCatalog';
import { getWorldComparison } from '../src/utils/worldComparison';
import { supplyTestTextures } from './support/textures';

test.use({ locale: 'en-US' });

test('compares day length separately from sidereal rotation', () => {
  const moon = getCatalogBody('moon')!;
  const earth = getCatalogBody('earth')!;
  expect(getWorldComparison(moon, 'day')).toBe(708.7);
  expect(getWorldComparison(moon, 'gravity')).toBeCloseTo(1.62, 2);
  expect(getWorldComparison(moon, 'diameter')! / getWorldComparison(earth, 'diameter')!).toBeCloseTo(0.273, 3);
});

test('opens the same-scale view and adds Earth as a reference', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T18:00:00Z&body=mercury&play=0');
  await page.locator('summary').filter({ hasText: 'Compare worlds' }).click();
  await page.getByLabel('Choose a second object').selectOption({ label: 'Moon (Earth)' });
  await page.getByRole('button', { name: 'View side by side' }).click();
  await expect(page.getByRole('heading', { name: 'Compare worlds' })).toBeVisible();
  await expect(page.getByText('Mercury is 1.40× the diameter of Moon.', { exact: false })).toBeVisible();
  await page.getByLabel('Include Earth reference').check();
  await page.getByRole('button', { name: 'Day length' }).click();
  await expect(page.getByText('4,222.6 h')).toBeVisible();
  await expect(page.getByText('708.7 h')).toBeVisible();
  await expect(page.getByText('24 h', { exact: true })).toBeVisible();
});
