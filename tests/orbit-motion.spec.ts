import { expect, test } from '@playwright/test';
import { supplyTestTextures } from './support/textures';

test.use({ reducedMotion: 'reduce' });

test('keeps the focused Earth label steady during accelerated playback', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-11T12:00:00Z&play=0&rate=20&body=free&size=visual');
  await page.getByRole('button', { name: 'Earth', exact: true }).click();
  const explore = page.getByRole('complementary', { name: 'Explore the solar system' });
  await expect(explore).toBeHidden();
  await page.keyboard.press('/');
  await expect(explore.getByRole('searchbox')).toBeFocused();
  await explore.getByRole('button', { name: 'Close explore panel' }).click();
  await expect(explore).toBeHidden();
  const label = page.locator('.body-label').filter({ hasText: /^Earth$/ });
  await expect(label).toBeInViewport({ timeout: 15_000 });
  await expect.poll(() => label.evaluate((element) => {
    const { x, width } = element.getBoundingClientRect();
    return Math.abs(x + width / 2 - window.innerWidth / 2);
  })).toBeLessThan(1);
  const timeline = page.getByRole('region', { name: 'Simulation timeline' }).locator('time');
  const startingTime = await timeline.getAttribute('datetime');
  const before = await label.boundingBox();
  if (!before || !startingTime) throw new Error('The initial camera and timeline must be visible.');

  await page.getByRole('button', { name: 'Play simulation' }).click();
  await expect(timeline).not.toHaveAttribute('datetime', startingTime);

  const greatestShift = await label.evaluate(async (element, origin) => {
    let shift = 0;
    for (let frame = 0; frame < 16; frame++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const { x, y } = element.getBoundingClientRect();
      shift = Math.max(shift, Math.hypot(x - origin.x, y - origin.y));
    }
    return shift;
  }, before);

  await expect(label).toBeInViewport();
  expect(greatestShift).toBeLessThan(1);
});
