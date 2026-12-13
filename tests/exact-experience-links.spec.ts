import { expect, test } from '@playwright/test';
import { createShareableSceneUrl, getDefaultSceneUrlState, parseSceneUrl } from '../src/utils/sceneUrl';
import { supplyTestTextures } from './support/textures';

test('validates view-specific settings and encodes only the active view', () => {
  const valid = parseSceneUrl('?view=world-comparison&worlds=mars,titan&metric=gravity&earthRef=1');
  expect(valid?.viewOptions).toEqual({ view: 'world-comparison', worlds: ['mars', 'titan'], metric: 'gravity', withEarth: true });
  expect(parseSceneUrl('?view=world-comparison&worlds=mars,mars&metric=bad')?.viewOptions).toBeUndefined();
  expect(parseSceneUrl('?view=stellar-neighborhood&stars=nearby&star=HIP%205397')?.viewOptions).toMatchObject({ layout: 'nearby', star: undefined });
  expect(parseSceneUrl('?view=observed-earth&satellite=himawari&opacity=0')?.viewOptions).toEqual({ view: 'observed-earth', satellite: 'himawari', opacity: 0 });
  expect(parseSceneUrl('?view=observed-earth&satellite=other&opacity=1.5')?.viewOptions).toBeUndefined();

  const url = new URL(createShareableSceneUrl({
    ...getDefaultSceneUrlState(),
    viewMode: 'observer-sky',
    viewOptions: valid?.viewOptions,
  }, 'https://orbital.test/?worlds=jupiter,earth&latitude=30&longitude=-10'));
  expect(url.searchParams.has('worlds')).toBe(false);
  expect(url.searchParams.has('latitude')).toBe(false);
});

test('saves and restores the chosen worlds and measurement', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?view=world-comparison&date=2026-12-13T04:30:00Z&play=0');
  await page.getByRole('combobox', { name: 'First world' }).selectOption('mars');
  await page.getByRole('combobox', { name: 'Second world' }).selectOption('titan');
  await page.getByRole('checkbox', { name: 'Include Earth reference' }).check();
  await page.getByRole('button', { name: 'Gravity', exact: true }).click();

  await page.getByRole('button', { name: 'Share experience' }).click();
  const link = new URL(await page.getByRole('textbox', { name: 'Experience link' }).inputValue());
  expect(link.searchParams.get('worlds')).toBe('mars,titan');
  expect(link.searchParams.get('metric')).toBe('gravity');
  expect(link.searchParams.get('earthRef')).toBe('1');
  await page.getByRole('button', { name: 'Save scene' }).click();

  await page.getByRole('button', { name: 'Mean diameter', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Experience link' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Experiences', exact: true }).click();
  await page.getByRole('button', { name: 'Saved scenes (1)', exact: true }).click();
  await page.getByRole('link', { name: /World comparison · Mars \/ Titan/ }).click();
  await expect(page.getByRole('combobox', { name: 'First world' })).toHaveValue('mars');
  await expect(page.getByRole('combobox', { name: 'Second world' })).toHaveValue('titan');
  await expect(page.getByRole('button', { name: 'Gravity', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('checkbox', { name: 'Include Earth reference' })).toBeChecked();
});

test('restores a selected star and the surrounding view', async ({ page }) => {
  await page.goto('/?view=stellar-neighborhood&date=2026-12-13T04:30:00Z&play=0');
  await page.getByRole('button', { name: 'Solar neighborhood' }).click();
  await page.getByLabel('Selected star').selectOption({ label: 'Barnard’s Star' });
  await page.getByRole('button', { name: 'Share experience' }).click();
  const link = await page.getByRole('textbox', { name: 'Experience link' }).inputValue();
  expect(new URL(link).searchParams.get('stars')).toBe('nearby');
  await page.goto(link);
  await expect(page.getByRole('button', { name: 'Solar neighborhood' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Selected star').locator('option:checked')).toHaveText('Barnard’s Star');
});
