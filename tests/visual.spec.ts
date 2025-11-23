import { test, expect, Page } from '@playwright/test';

// Helper function to wait for scene to be ready
async function waitForSceneReady(page: Page) {
  await page.waitForSelector('canvas');
  // Wait for textures to load - give it a few seconds
  await page.waitForTimeout(3000);
}

// Helper function to focus on a specific body
async function focusOnBody(page: Page, bodyId: string) {
  // Use the select dropdown to focus on a body
  const selectElement = page.locator('select');
  await selectElement.selectOption(bodyId);
  await page.waitForTimeout(2000); // Wait for camera to move and settle
}

test.describe('Visual Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
    await waitForSceneReady(page);
  });

  test('full solar system overview', async ({ page }) => {
    // Take a screenshot of the entire solar system
    await expect(page).toHaveScreenshot('solar-system-overview.png', {
      // Using global maxDiffPixels from config
    });
  });

  test.describe('Sun', () => {
    test('sun renders with correct appearance', async ({ page }) => {
      await focusOnBody(page, 'sun');
      await expect(page).toHaveScreenshot('sun.png', {
        // Using global maxDiffPixels from config
      });
    });
  });

  test.describe('Inner Planets', () => {
    test('mercury renders correctly', async ({ page }) => {
      await focusOnBody(page, 'mercury');
      await expect(page).toHaveScreenshot('mercury.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('venus renders with atmosphere', async ({ page }) => {
      await focusOnBody(page, 'venus');
      await expect(page).toHaveScreenshot('venus.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('earth renders with atmosphere and clouds', async ({ page }) => {
      await focusOnBody(page, 'earth');
      await expect(page).toHaveScreenshot('earth.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('earth with moon visible', async ({ page }) => {
      await focusOnBody(page, 'earth');
      // Zoom out a bit to see the moon
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(1000);
      await expect(page).toHaveScreenshot('earth-with-moon.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('mars renders with atmosphere', async ({ page }) => {
      await focusOnBody(page, 'mars');
      await expect(page).toHaveScreenshot('mars.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('mars with moons visible', async ({ page }) => {
      await focusOnBody(page, 'mars');
      // Zoom out to see moons
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(1000);
      await expect(page).toHaveScreenshot('mars-with-moons.png', {
        // Using global maxDiffPixels from config
      });
    });
  });

  test.describe('Asteroid Belt', () => {
    test('asteroid belt renders with correct distribution', async ({ page }) => {
      // Zoom out to see the asteroid belt
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 800); // Zoom out
      await page.waitForTimeout(1000);

      await expect(page).toHaveScreenshot('asteroid-belt.png', {
        // Using global maxDiffPixels from config // Higher tolerance for particle systems
      });
    });
  });

  test.describe('Outer Planets - Jupiter', () => {
    test('jupiter renders correctly', async ({ page }) => {
      await focusOnBody(page, 'jupiter');
      await expect(page).toHaveScreenshot('jupiter.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('jupiter with galilean moons visible', async ({ page }) => {
      await focusOnBody(page, 'jupiter');
      // Zoom out to see the moons
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(1000);
      await expect(page).toHaveScreenshot('jupiter-with-moons.png', {
        // Using global maxDiffPixels from config
      });
    });
  });

  test.describe('Outer Planets - Saturn', () => {
    test('saturn renders with rings', async ({ page }) => {
      await focusOnBody(page, 'saturn');
      await expect(page).toHaveScreenshot('saturn.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('saturn with titan visible', async ({ page }) => {
      await focusOnBody(page, 'saturn');
      // Zoom out to see Titan
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(1000);
      await expect(page).toHaveScreenshot('saturn-with-titan.png', {
        // Using global maxDiffPixels from config
      });
    });
  });

  test.describe('Outer Planets - Uranus', () => {
    test('uranus renders with rings', async ({ page }) => {
      await focusOnBody(page, 'uranus');
      await expect(page).toHaveScreenshot('uranus.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('uranus with moons visible', async ({ page }) => {
      await focusOnBody(page, 'uranus');
      // Zoom out to see moons
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(1000);
      await expect(page).toHaveScreenshot('uranus-with-moons.png', {
        // Using global maxDiffPixels from config
      });
    });
  });

  test.describe('Outer Planets - Neptune', () => {
    test('neptune renders correctly', async ({ page }) => {
      await focusOnBody(page, 'neptune');
      await expect(page).toHaveScreenshot('neptune.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('neptune with triton visible', async ({ page }) => {
      await focusOnBody(page, 'neptune');
      // Zoom out to see Triton
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(1000);
      await expect(page).toHaveScreenshot('neptune-with-triton.png', {
        // Using global maxDiffPixels from config
      });
    });
  });

  test.describe('Orbit Lines', () => {
    test('orbit lines render for all planets', async ({ page }) => {
      // Zoom out to see all orbits
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 1000); // Zoom out significantly
      await page.waitForTimeout(1000);

      await expect(page).toHaveScreenshot('orbit-lines.png', {
        // Using global maxDiffPixels from config
      });
    });

    test('inner planet orbits detail', async ({ page }) => {
      // Moderate zoom to see inner planet orbits clearly
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(1000);

      await expect(page).toHaveScreenshot('inner-planet-orbits.png', {
        // Using global maxDiffPixels from config
      });
    });
  });
});
