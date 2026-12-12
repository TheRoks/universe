import { expect, test } from '@playwright/test';
import { createShareableSceneUrl, getDefaultSceneUrlState, parseSceneUrl } from '../src/utils/sceneUrl';
import { supplyTestTextures } from './support/textures';

test('round-trips an experience without copying the original query or fragment', () => {
  const state = { ...getDefaultSceneUrlState(), date: new Date('2027-08-02T10:06:00Z'), isPlaying: false, viewMode: 'eclipse-replay' as const };
  const shared = new URL(createShareableSceneUrl(state, 'https://example.test/universe/?latitude=1&longitude=2&extra=3#private'));
  expect(shared.pathname).toBe('/universe/');
  expect(shared.hash).toBe('');
  expect(shared.searchParams.has('latitude')).toBe(false);
  expect(shared.searchParams.has('longitude')).toBe(false);
  expect(shared.searchParams.has('extra')).toBe(false);
  expect(parseSceneUrl(shared.search)).toEqual(state);
  expect(parseSceneUrl('?view=unknown')?.viewMode).toBeUndefined();
});

test('shares the selected Mars instant and restores experiences with browser history', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?view=mars-horizon&date=2026-12-12T07:38:31Z&play=0&latitude=50&longitude=5');
  await expect(page.getByRole('heading', { name: 'Earth from Mars' })).toBeVisible();
  const clock = page.getByLabel('Scene time · UTC');
  await expect(clock).toHaveValue('2026-12-12T07:38:31');
  await clock.fill('2026-12-13T21:15:32');
  await page.getByRole('button', { name: 'Share experience' }).click();
  const link = await page.getByRole('textbox', { name: 'Experience link' }).inputValue();
  const url = new URL(link);
  expect(url.searchParams.get('view')).toBe('mars-horizon');
  expect(url.searchParams.get('date')).toBe('2026-12-13T21:15:32.000Z');
  expect(url.searchParams.get('play')).toBe('0');
  expect(url.searchParams.has('latitude')).toBe(false);

  await page.goto(link);
  await expect(clock).toHaveValue('2026-12-13T21:15:32');
  await page.getByRole('button', { name: 'Experiences', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Jupiter telescope/ }).click();
  await expect(page).toHaveURL(/[?&]view=jupiter-telescope(&|$)/);
  await expect(page.getByRole('heading', { name: 'Jupiter through a telescope' })).toBeVisible();
  await page.goBack();
  await expect(clock).toHaveValue('2026-12-13T21:15:32');
});
