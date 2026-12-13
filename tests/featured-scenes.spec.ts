import { expect, test } from '@playwright/test';
import { eclipsePreview } from '../src/data/eclipsePreview';
import { getShadowCoordinates } from '../src/utils/eclipseReplay';
import { supplyTestTextures } from './support/textures';

test.use({ viewport: { width: 390, height: 844 } });

test('opens a featured scene, restores a reception link, and previews Sky without GPS', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/');
  await page.getByRole('link', { name: /Voyager’s signal/ }).click();
  await expect(page.getByRole('heading', { name: 'Light travel' })).toBeVisible();
  await page.getByLabel('Anchor event').selectOption('reception');
  await page.getByRole('button', { name: 'Share this instant' }).click();
  const link = await page.getByRole('textbox', { name: 'Shareable light travel link' }).inputValue();
  const expected = new URL(link);
  expect(expected.searchParams.get('anchor')).toBe('reception');
  await page.goto(link);
  await expect(page.getByLabel('Signal source')).toHaveValue('voyager2');
  await expect(page.getByLabel('Anchor event')).toHaveValue('reception');
  await expect(page.getByLabel('Anchor time · UTC')).toHaveValue(expected.searchParams.get('date')!.slice(0, 19));

  await page.goto('/');
  await page.getByRole('link', { name: /Tonight from here/ }).click();
  await page.getByLabel('Preview a city').selectOption({ label: 'Amsterdam' });
  await expect(page.getByRole('heading', { name: 'Tonight from here' })).toBeVisible();
  await expect(page).not.toHaveURL(/Amsterdam|latitude|longitude/);
});


test('matches the lightweight shadow track to replay geometry', () => {
  for (const [clock, latitude, longitude] of eclipsePreview) {
    const point = getShadowCoordinates(new Date(`2027-08-02T${clock}:00Z`));
    expect(point?.latitude).toBeCloseTo(latitude, 3);
    expect(point?.longitude).toBeCloseTo(longitude, 3);
  }
});

test('carries the opening shadow position to the full replay', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Follow the Moon’s shadow' })).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('slider', { name: /Shadow position/ }).fill('9');
  await expect(page.getByRole('slider', { name: /Shadow position/ })).toHaveAttribute('aria-valuetext', '09:15 UTC');
  await page.getByRole('link', { name: 'Open eclipse replay' }).click();
  await expect(page.getByLabel('Replay time')).toHaveAttribute('aria-valuetext', '09:15:00 UTC');
});
