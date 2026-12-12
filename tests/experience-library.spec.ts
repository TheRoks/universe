import { expect, test } from '@playwright/test';
import { supplyTestTextures } from './support/textures';

test('finds experiences by keyword and reopens the gallery from a specialized view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T07:38:31Z&play=0');
  const trigger = page.getByRole('button', { name: 'Experiences', exact: true });
  const gallery = page.getByRole('dialog', { name: 'Experiences' });
  const search = gallery.getByRole('searchbox', { name: 'Search experiences' });

  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(gallery.getByRole('button', { name: /^Orbit / })).toHaveAttribute('aria-current', 'true');
  await search.fill('a missing experience');
  await expect(gallery.getByText('No matching experiences.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(gallery).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(search).toHaveValue('');
  await search.fill('gaia');
  await expect(gallery.getByRole('status')).toHaveText('1 experience found.');
  await gallery.getByRole('button', { name: /Stellar neighborhood/ }).click();
  await expect(page.getByRole('heading', { name: 'Stellar neighborhood' })).toBeVisible();

  await trigger.click();
  await expect(gallery.getByRole('button', { name: /Stellar neighborhood/ })).toHaveAttribute('aria-current', 'true');
  await search.fill('galilean shadows');
  await gallery.getByRole('button', { name: /Jupiter telescope/ }).click();
  await expect(page.getByRole('heading', { name: /Jupiter.*telescope/i })).toBeVisible();
  await expect(trigger).toBeVisible();
});
