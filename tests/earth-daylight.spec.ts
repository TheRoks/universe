import { expect, test } from '@playwright/test';
import { supplyTestTextures } from './support/textures';

test.use({ reducedMotion: 'reduce', locale: 'en-GB' });

test('inspects morning twilight and opens the local sky at the same instant', async ({ page }) => {
  await supplyTestTextures(page);
  const instant = '2026-12-12T07:38:31.000Z';
  await page.goto('/?date=' + instant + '&body=earth&play=0');
  const daylight = page.getByRole('region', { name: 'Daylight on Earth' });
  await daylight.getByLabel('Pin a city').selectOption('Amsterdam');
  await expect(daylight.getByText('Until sunrise')).toBeVisible();
  await expect(daylight.getByText('08:41 CET')).toBeVisible();
  await expect(daylight.getByText(/^-1\.\d°$/)).toBeVisible();

  await daylight.getByLabel('Pin a city').selectOption('Dakar');
  await expect(daylight.getByText('Daylight remaining')).toBeVisible();
  await daylight.getByRole('button', { name: 'View sky from here' }).click();
  await expect(page.getByText(/Dakar · 14\.717°/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Simulation timeline' }).locator('time')).toHaveAttribute('datetime', instant);
});
