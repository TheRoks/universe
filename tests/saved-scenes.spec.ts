import { expect, test } from '@playwright/test';

test('saves an instant once, reopens it after navigating away, and removes it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?view=apophis-flyby&date=2029-04-13T20:01:00Z&play=0&latitude=52.37&longitude=4.90');
  const save = page.getByRole('button', { name: 'Save scene', exact: true });
  await save.click();
  await expect(page.getByText('Scene saved in this browser.')).toBeAttached();
  await save.click();
  await expect(page.getByText('This scene is already saved.')).toBeAttached();

  await page.goto('/?view=sky&live=1');
  const reopen = async () => {
    await page.getByRole('button', { name: 'Experiences', exact: true }).click();
    await page.getByRole('button', { name: 'Saved scenes (1)', exact: true }).click();
  };
  await reopen();
  const saved = page.getByRole('link', { name: /Apophis flyby.*2029-04-13 20:01:00 UTC/ });
  await expect(saved).toBeVisible();
  const link = new URL(await saved.getAttribute('href') ?? '', page.url());
  expect(link.searchParams.get('play')).toBe('0');
  expect(link.searchParams.get('date')).toBe('2029-04-13T20:01:00.000Z');
  expect(link.searchParams.has('latitude')).toBe(false);
  expect(link.searchParams.has('longitude')).toBe(false);

  await saved.click();
  await expect(page.getByRole('slider', { name: 'Flyby time' })).toHaveAttribute('aria-valuetext', '2029-04-13 20:01:00 UTC');
  await reopen();
  await page.getByRole('button', { name: /Remove saved Apophis flyby/ }).click();
  await expect(page.getByRole('button', { name: 'Saved scenes', exact: true })).toBeFocused();
  await expect(page.getByText('Use Save scene next to the share controls to keep an instant here.')).toBeVisible();
});
