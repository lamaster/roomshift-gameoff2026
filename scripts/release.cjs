const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const url = pathToFileURL(resolve('dist/index.html'));
url.search = 'inspect';

async function check(browser, scenario) {
  const context = await browser.newContext({
    offline: true,
    viewport: { width: 640, height: 390 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce'
  });
  try {
    await context.addInitScript((scenario) => {
      localStorage.setItem('vesper-room-v1-preferences', JSON.stringify({ sound: false }));
      localStorage.setItem('vesper-room-v1-render-scale', '.5');
      // A completed theatre unlocks the Harlequin in the workshop.
      localStorage.setItem('vesper-room-v1-restored-room-theatre', 'true');
      if (scenario === 'missing' || scenario === 'unsupported') {
        Object.defineProperty(navigator, 'gpu', { value: undefined });
      } else if (scenario === 'no-adapter' || scenario === 'device-rejected') {
        const adapter =
          scenario === 'no-adapter'
            ? null
            : {
                requestDevice: async () => {
                  throw Error('Device unavailable');
                }
              };
        Object.defineProperty(navigator, 'gpu', { value: { requestAdapter: async () => adapter } });
      }
      if (scenario === 'unsupported' || scenario === 'canvas-rejected') {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          if (scenario === 'unsupported' && type === 'webgl2') return null;
          // Claim the candidate canvas first to exercise context exclusivity on fallback.
          if (scenario === 'canvas-rejected' && type === 'webgpu') {
            const gpu = original.call(this, type);
            if (gpu)
              gpu.configure = () => {
                throw Error('Canvas configuration failed');
              };
            return gpu;
          }
          return original.call(this, type, ...args);
        };
      }
    }, scenario);
    const page = await context.newPage();
    const errors = [],
      external = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (msg) => {
      if (msg.type() === 'error' && scenario !== 'unsupported') errors.push(msg.text());
    });
    page.on('request', (request) => {
      if (/^https?:/i.test(request.url())) external.push(request.url());
    });
    await page.goto(url.href);
    if (scenario === 'unsupported') {
      await page.locator('#fallback').waitFor();
      assert.match(await page.locator('#errorMsg').textContent(), /WebGPU or WebGL 2/);
      assert.equal(await page.locator('[data-room="study"]').isEnabled(), false);
      return;
    }
    const available =
      scenario === 'default' && (await page.evaluate(async () => !!(await navigator.gpu?.requestAdapter())));
    const expected = available ? 'webgpu' : 'webgl2';
    await page.waitForFunction(() => window.roomInspect?.().ready, null, { timeout: 60000 });
    assert.equal(await page.evaluate(() => document.body.dataset.renderer), expected);
    const excluded = '#autoAssemble, #autoLose, #help, button[aria-label="Controls"]';
    assert.equal(await page.locator(excluded).count(), 0);
    await page.locator('#settings').click();
    await page.waitForFunction(() => window.roomInspect().drawCalls > 0);
    await page.keyboard.press('Escape');
    if (scenario === 'default' || scenario === 'missing') {
      await page.locator('[data-room="study"]').click();
      await page.waitForFunction(() => window.roomInspect().guide && !document.querySelector('#guide').hidden);
      await page.locator('#room').focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => window.roomInspect().moves === 1);
      await page.locator('#pause').click();
      assert.equal(await page.locator(excluded).count(), 0);
      await page.getByRole('button', { name: 'Settings', exact: true }).click();
      assert(await page.locator('#renderScale').isVisible());
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Title screen' }).click();
      await page.locator('#benchEntry').click();
      await page.locator('[data-object="tableautomaton"]').click();
      await page.waitForFunction(
        () => {
          const state = window.objectInspect();
          return state.id === 'tableautomaton' && state.ready && !state.staged && state.sequence === 'idle';
        },
        null,
        { timeout: 60000 }
      );
      assert((await page.locator('#objectHandles [data-control]').count()) > 0);
      assert.equal(await page.locator(excluded).count(), 0);
      assert.equal(await page.evaluate(() => window.roomInspect().renderer), expected);
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(scenario + ' → ' + expected);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    for (const scenario of [
      'default',
      'missing',
      'no-adapter',
      'device-rejected',
      'canvas-rejected',
      'unsupported'
    ])
      await check(browser, scenario);
    console.log('Release controls, rendering and fallback checks passed.');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
