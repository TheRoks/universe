import { test } from '@playwright/test';

test('comprehensive memory and performance test', async ({ page }) => {
  test.setTimeout(90000); // 90 seconds to allow for 60s test + overhead

  // Navigate to the app
  await page.goto('http://localhost:5173');

  // Wait for the scene to load (look for canvas)
  await page.waitForSelector('canvas');

  // Give it a moment to settle
  await page.waitForTimeout(2000);

  // Monitor memory usage and FPS
  const metrics: { time: number; memory: number; fps: number; action: string }[] = [];
  const startTime = Date.now();
  const duration = 60000; // Run for 60 seconds (expanded from 30s)

  // Inject a script to measure FPS
  await page.evaluate(() => {
    interface CustomWindow extends Window {
      fps: number;
      frameCount: number;
      lastTime: number;
    }
    const win = window as unknown as CustomWindow;
    win.fps = 0;
    win.frameCount = 0;
    win.lastTime = performance.now();

    function loop() {
      const winLoop = window as unknown as CustomWindow;
      winLoop.frameCount++;
      const now = performance.now();
      if (now - winLoop.lastTime >= 1000) {
        winLoop.fps = winLoop.frameCount;
        winLoop.frameCount = 0;
        winLoop.lastTime = now;
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  });

  let currentAction = 'Initial load';
  let sampleCount = 0;

  // Helper function to collect metrics
  const collectMetrics = async () => {
    const metricsSample = await page.evaluate(() => {
      interface CustomWindow extends Window {
        performance: Performance & {
          memory?: {
            usedJSHeapSize: number;
          };
        };
        fps?: number;
      }

      const win = window as unknown as CustomWindow;
      const memory = win.performance.memory ? win.performance.memory.usedJSHeapSize / 1048576 : 0;
      const fps = win.fps || 0;
      return { memory, fps };
    });

    const elapsedTime = (Date.now() - startTime) / 1000;
    metrics.push({ time: elapsedTime, ...metricsSample, action: currentAction });

    console.log(`[${currentAction}] Time: ${elapsedTime.toFixed(1)}s, Memory: ${metricsSample.memory.toFixed(2)} MB, FPS: ${metricsSample.fps}`);
    sampleCount++;
  };

  // Test sequence with various interactions
  while (Date.now() - startTime < duration) {
    const elapsed = Date.now() - startTime;

    // Phase 1: Initial observation (0-10s)
    if (elapsed < 10000) {
      currentAction = 'Initial observation';
      await collectMetrics();
      await page.waitForTimeout(1000);
    }
    // Phase 2: Zoom in/out (10-20s)
    else if (elapsed < 20000) {
      currentAction = 'Camera zoom';
      // Simulate mouse wheel zoom
      await page.mouse.move(400, 300);
      await page.mouse.wheel(0, elapsed % 4000 < 2000 ? -100 : 100);
      await collectMetrics();
      await page.waitForTimeout(1000);
    }
    // Phase 3: Speed changes (20-30s)
    else if (elapsed < 30000) {
      currentAction = 'Speed control';
      // Find and interact with speed slider
      const speedSlider = await page.locator('input[type="range"][min="-365"]').first();
      if (await speedSlider.count() > 0) {
        const speedValue = Math.round(Math.sin(elapsed / 1000) * 365); // Oscillate speed, rounded to integer
        await speedSlider.fill(speedValue.toString());
      }
      await collectMetrics();
      await page.waitForTimeout(1000);
    }
    // Phase 4: Play/Pause toggling (30-40s)
    else if (elapsed < 40000) {
      currentAction = 'Play/Pause toggle';
      const playButton = await page.locator('button:has-text("PLAY"), button:has-text("PAUSE")').first();
      if (await playButton.count() > 0) {
        await playButton.click();
      }
      await collectMetrics();
      await page.waitForTimeout(1000);
    }
    // Phase 5: Planet focusing (40-50s)
    else if (elapsed < 50000) {
      currentAction = 'Planet interaction';
      // Click on canvas to potentially select planets
      const canvas = await page.locator('canvas').first();
      const box = await canvas.boundingBox();
      if (box) {
        // Click at different positions to try to select different planets
        const x = box.x + box.width * (0.3 + 0.4 * Math.random());
        const y = box.y + box.height * (0.3 + 0.4 * Math.random());
        await page.mouse.click(x, y);
      }
      await collectMetrics();
      await page.waitForTimeout(1000);
    }
    // Phase 6: Rapid camera movement (50-60s)
    else {
      currentAction = 'Rapid camera movement';
      const canvas = await page.locator('canvas').first();
      const box = await canvas.boundingBox();
      if (box) {
        // Simulate dragging camera around
        const startX = box.x + box.width / 2;
        const startY = box.y + box.height / 2;
        const endX = startX + (Math.random() - 0.5) * 200;
        const endY = startY + (Math.random() - 0.5) * 200;

        await page.mouse.move(startX, startY);
        await page.mouse.down();
        await page.mouse.move(endX, endY);
        await page.mouse.up();
      }
      await collectMetrics();
      await page.waitForTimeout(1000);
    }
  }

  // Analyze results
  const startMemory = metrics[0].memory;
  const endMemory = metrics[metrics.length - 1].memory;
  const peakMemory = Math.max(...metrics.map(m => m.memory));
  const memoryGrowth = endMemory - startMemory;
  const avgFps = metrics.reduce((acc, m) => acc + m.fps, 0) / metrics.length;
  const minFps = Math.min(...metrics.map(m => m.fps));
  const maxFps = Math.max(...metrics.map(m => m.fps));

  // Calculate memory growth rate (MB per second)
  const memoryGrowthRate = memoryGrowth / (duration / 1000);

  console.log('\n=== Performance Test Results ===');
  console.log(`Duration: ${(duration / 1000).toFixed(1)}s`);
  console.log(`Samples collected: ${sampleCount}`);
  console.log(`\nMemory Statistics:`);
  console.log(`  Start: ${startMemory.toFixed(2)} MB`);
  console.log(`  End: ${endMemory.toFixed(2)} MB`);
  console.log(`  Peak: ${peakMemory.toFixed(2)} MB`);
  console.log(`  Growth: ${memoryGrowth.toFixed(2)} MB`);
  console.log(`  Growth Rate: ${memoryGrowthRate.toFixed(3)} MB/s`);
  console.log(`\nFPS Statistics:`);
  console.log(`  Average: ${avgFps.toFixed(1)}`);
  console.log(`  Min: ${minFps}`);
  console.log(`  Max: ${maxFps}`);

  // Group metrics by action phase
  const phaseStats = metrics.reduce((acc, m) => {
    if (!acc[m.action]) {
      acc[m.action] = { count: 0, totalFps: 0, totalMemory: 0 };
    }
    acc[m.action].count++;
    acc[m.action].totalFps += m.fps;
    acc[m.action].totalMemory += m.memory;
    return acc;
  }, {} as Record<string, { count: number; totalFps: number; totalMemory: number }>);

  console.log(`\nPerformance by Phase:`);
  Object.entries(phaseStats).forEach(([action, stats]) => {
    const avgPhaseFps = stats.totalFps / stats.count;
    const avgPhaseMemory = stats.totalMemory / stats.count;
    console.log(`  ${action}: Avg FPS ${avgPhaseFps.toFixed(1)}, Avg Memory ${avgPhaseMemory.toFixed(2)} MB`);
  });

  // Warnings and assertions
  if (memoryGrowth > 100) {
    console.warn(`\n⚠️  WARNING: Significant memory growth detected (${memoryGrowth.toFixed(2)} MB over ${duration / 1000}s)`);
  }

  if (memoryGrowthRate > 1) {
    console.warn(`\n⚠️  WARNING: High memory growth rate (${memoryGrowthRate.toFixed(3)} MB/s)`);
  }

  if (avgFps < 30) {
    console.warn(`\n⚠️  WARNING: Low average FPS (${avgFps.toFixed(1)})`);
  }

  if (minFps < 10) {
    console.warn(`\n⚠️  WARNING: Very low minimum FPS detected (${minFps})`);
  }

  console.log('\n✅ Performance test completed');
});
