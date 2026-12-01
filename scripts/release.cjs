const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const {
  checkLook,
  checkMaze,
  checkResolution,
  checkMobileGestures,
  chromiumInput
} = require('../tests/mobile-input.cjs');

const url = pathToFileURL(resolve('dist/index.html'));
url.search = 'inspect';

async function transferCaptureOnMove(page) {
  await page.locator('#room').evaluate((canvas) => {
    canvas.addEventListener('pointermove', (e) => document.documentElement.setPointerCapture(e.pointerId), {
      once: true
    });
  });
}

async function checkStudyDrags(page, hasTouch) {
  const session = await page.context().newCDPSession(page);
  const mouse = (type, { x, y }) =>
    session.send('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      button: type === 'mouseMoved' ? 'none' : 'left',
      buttons: type === 'mouseReleased' ? 0 : 1
    });
  const touch = (type, point) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: point ? [{ x: point.x, y: point.y, id: 1 }] : []
    });
  const quarterTurn = Math.PI / 2;
  for (const index of [0, 1]) {
    await page.waitForFunction(() => window.roomInspect().guide && !document.querySelector('#guide').hidden);
    const guide = await page.evaluate(() => window.roomInspect().guide);
    const size = page.viewportSize();
    const span = Math.max(75, Math.min(152, Math.min(size.width, size.height) * 0.24));
    const at = (fraction) => ({
      x: guide.x + guide.dx * span * fraction,
      y: guide.y + guide.dy * span * fraction
    });
    const useTouch = hasTouch && index === 0;
    const move = (p) => (useTouch ? touch('touchMove', p) : mouse('mouseMoved', p));
    const angleAt = async (fraction) => {
      await move(at(fraction));
      return page.evaluate(async (sign) => {
        let last = 0;
        for (let frame = 0; frame < 90; frame++) {
          await new Promise(requestAnimationFrame);
          const angle = window.roomInspect().angle * sign;
          if (frame >= 3 && Math.abs(angle - last) < 0.00003) return angle;
          last = angle;
        }
        throw Error('Held layer did not settle');
      }, guide.turn.s);
    };
    if (useTouch) await touch('touchStart', guide);
    else await mouse('mousePressed', guide);
    await move(at(0.8));
    if (index === 0) await transferCaptureOnMove(page);
    const aligned = await angleAt(1);
    const near = await angleAt(1.15);
    const far = await angleAt(1.3);
    assert(Math.abs(aligned - quarterTurn) < 0.025, 'Layer should align at normal travel');
    assert(near > quarterTurn + 0.02 && far > near, 'Held layer should move past the stop');
    assert(far - near < near - aligned, 'Equal pointer steps should turn the layer progressively less');
    assert(
      Math.abs((await angleAt(0.75)) - 0.75 * quarterTurn) < 0.025,
      'Pulling back should unwind the overshoot'
    );
    const extended = await angleAt(2);
    assert(
      extended > far && extended <= 1.05 * quarterTurn,
      'Long swipes should approach the original 4.5° of play: ' + JSON.stringify({ aligned, near, far, extended })
    );
    if (useTouch) await touch('touchEnd');
    else if (index === 0) {
      await angleAt(1);
      await mouse('mouseReleased', at(1));
    } else {
      // A final up sample may differ from the last movement that positioned the layer.
      await mouse('mouseReleased', guide);
    }
    await page.waitForFunction(() => !window.roomInspect().turn);
    const state = await page.evaluate(() => window.roomInspect());
    assert.equal(state.moves, index + 1, 'Aligned room layer returned on release');
    assert.deepEqual(state.undo.at(-1), guide.turn);
  }
  await page.waitForFunction(() => {
    const s = window.objectInspect();
    return s.id === 'portrait' && s.ready && !s.staged && s.sequence === 'idle';
  });
  for (const [index, travel] of [1, 1.15, 2.5].entries()) {
    const { tile, source, target, seat } = await page.evaluate(() => {
      const s = window.objectInspect();
      const tile = s.controls.find((c) => c.id === s.hint.id);
      const empty = s.seats.find((seat) => !seat.occupied);
      return { tile: tile.id, source: tile.point, target: empty.point, seat: empty.index };
    });
    const at = (fraction) => ({
      x: source.x + (target.x - source.x) * fraction,
      y: source.y + (target.y - source.y) * fraction
    });
    await mouse('mousePressed', source);
    await mouse('mouseMoved', at(0.8));
    if (index === 1) await transferCaptureOnMove(page);
    await mouse('mouseMoved', at(travel));
    await page.waitForFunction(
      ({ tile, target }) => {
        const p = window.objectInspect().controls.find((c) => c.id === tile).point;
        return Math.hypot(p.x - target.x, p.y - target.y) < 2;
      },
      { tile, target }
    );
    await mouse('mouseReleased', index === 2 ? source : at(travel));
    const position = await page.evaluate(
      (tile) => window.objectInspect().controls.find((c) => c.id === tile).value,
      tile
    );
    assert.equal(position, seat, 'Seated portrait tile returned on release');
  }
  await session.detach();
}

async function check(browser, scenario) {
  const hasTouch = scenario === 'default';
  const context = await browser.newContext({
    offline: true,
    viewport: { width: 640, height: 390 },
    deviceScaleFactor: hasTouch ? 3 : 2,
    hasTouch,
    reducedMotion: 'reduce'
  });
  try {
    await context.addInitScript((scenario) => {
      localStorage.setItem('vesper-room-v1-preferences', JSON.stringify({ sound: false }));
      localStorage.setItem('vesper-room-v1-render-scale', '0.5');
      localStorage.setItem('vesper-room-v1-restored-room-nursery', 'true');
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
    if (hasTouch) {
      const input = await context.newCDPSession(page);
      await checkMobileGestures(page, chromiumInput(input, 1));
      await input.detach();
    }
    await page.locator('#settings').click();
    await page.waitForFunction(() => window.roomInspect().drawCalls > 0);
    if (scenario === 'default' || scenario === 'missing') await checkResolution(page, hasTouch);
    await page.keyboard.press('Escape');
    if (scenario === 'default' || scenario === 'missing') {
      await page.locator('[data-room="study"]').click();
      await page.waitForFunction(
        () => window.roomInspect().mode === 'play' && !document.querySelector('#assembled').hidden
      );
      const input = await context.newCDPSession(page);
      await checkLook(page, chromiumInput(input, hasTouch ? 2 : 0, true));
      await page.reload();
      await page.locator('[data-room="study"]').click();
      await checkStudyDrags(page, hasTouch);
      await page.locator('#objectBack').click();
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
      const maze = new URL(url);
      maze.hash = 'workshop/dollhouse';
      await page.goto(maze.href);
      await checkMaze(page, chromiumInput(input, hasTouch ? 1 : 0));
      await input.detach();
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
