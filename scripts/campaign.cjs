const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { mkdir, readFile, writeFile } = require('node:fs/promises');
const { dirname, resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const rooms = [
  ['study', 'portrait'],
  ['nursery', 'dollhouse'],
  ['library', 'shelflift'],
  ['post', 'dispatch'],
  ['tower', 'geartrain'],
  ['observatory', 'starchart'],
  ['theatre', 'lantern'],
  ['gamesroom', 'tableautomaton']
];

const htmlPath = resolve(process.argv[2] || 'dist/debug/index.html');
const reportPath = process.argv[3] ? resolve(process.argv[3]) : null;
const renderer = process.env.CAMPAIGN_RENDERER || 'software';
assert(['software', 'webgpu', 'webgl2'].includes(renderer), 'Unknown campaign renderer');
const url = pathToFileURL(htmlPath);
url.search =
  renderer === 'software'
    ? 'inspect&render=software&air=0&dust=0'
    : renderer === 'webgl2'
      ? 'inspect&render=webgl2'
      : 'inspect';

async function runCampaign() {
  const report = {
    sha256: createHash('sha256')
      .update(await readFile(htmlPath))
      .digest('hex'),
    status: 'running',
    rooms: [],
    browserErrors: [],
    externalRequests: []
  };
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: renderer === 'software' ? ['--disable-gpu', '--disable-dev-shm-usage'] : ['--disable-dev-shm-usage']
  });

  try {
    const context = await browser.newContext({
      offline: true,
      locale: 'en-US',
      viewport: { width: 660, height: 410 },
      deviceScaleFactor: 0.5
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => report.browserErrors.push(String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') report.browserErrors.push(message.text());
    });
    page.on('request', (request) => {
      if (/^https?:/i.test(request.url())) report.externalRequests.push(request.url());
    });

    await page.addInitScript(() => {
      let clock = 0;
      let nextId = 0;
      let callbacks = new Map();
      window.requestAnimationFrame = (callback) => {
        callbacks.set(++nextId, callback);
        return nextId;
      };
      window.cancelAnimationFrame = (id) => callbacks.delete(id);
      window.advanceTestFrame = () => {
        const batch = callbacks;
        callbacks = new Map();
        clock += 133;
        for (const callback of batch.values()) callback(clock);
      };
      localStorage.setItem('vesper-room-v1-preferences', JSON.stringify({ sound: false }));
      localStorage.setItem('vesper-room-v1-render-scale', '.5');
    });

    const boot = () =>
      page.waitForFunction(
        () => {
          window.advanceTestFrame();
          return typeof window.roomInspect === 'function';
        },
        null,
        { polling: 80, timeout: 60000 }
      );

    const step = (count) =>
      page.evaluate((count) => {
        for (let i = 0; i < count; i++) window.advanceTestFrame();
      }, count);

    async function until(phase, limit = 1200) {
      for (let elapsed = 0; elapsed < limit; elapsed += 32) {
        const matched = await page.evaluate(
          ({ phase, frames }) => {
            const matches = () => {
              const room = window.roomInspect();
              switch (phase) {
                case 'room ready':
                  return room.mode === 'play' && room.layer === 'room' && !room.turn;
                case 'tutorial arrow':
                  return !!room.guide && !document.querySelector('#guide').hidden;
                case 'carrying key':
                  return room.layer === 'key' && room.keyTaken;
                case 'key in lock':
                  return room.layer === 'door' && room.keyInLock;
                case 'open door':
                  return room.doorAngle > 1.38;
                case 'next room':
                  return room.mode === 'arrival' || room.mode === 'intro';
                case 'ending':
                  return room.mode === 'end' && room.sheet === 'end';
              }
              const object = window.objectInspect();
              switch (phase) {
                case 'mechanism ready':
                  return room.mode === 'object' && object.ready && !object.staged && object.sequence === 'idle';
                case 'rewind offer':
                  return object.matchScene === 'offer' && !document.querySelector('#parlourOffer').hidden;
                case 'match restored':
                  return object.ready && object.matchScene === 'play' && object.sequence === 'idle';
                case 'key exposed': {
                  const key = document.querySelector('#takeKey');
                  return object.keyAvailable && key && !key.hidden;
                }
                default:
                  throw new Error('Unknown campaign phase: ' + phase);
              }
            };
            for (let i = 0; i < frames; i++) {
              if (matches()) return true;
              window.advanceTestFrame();
            }
            return !!matches();
          },
          { phase, frames: Math.min(32, limit - elapsed) }
        );
        if (matched) return;
      }
      const state = await page.evaluate(() => {
        const room = window.roomInspect(),
          object = window.objectInspect();
        return {
          room: room.room,
          layer: room.layer,
          mode: room.mode,
          mechanism: object.id,
          sequence: object.sequence,
          match: object.matchScene,
          errors: room.shaderErrors
        };
      });
      throw new Error('Timed out waiting for ' + phase + ': ' + JSON.stringify(state));
    }

    async function click(selector) {
      const button = page.locator(selector);
      assert(await button.isVisible(), 'Hidden: ' + selector);
      assert(await button.isEnabled(), 'Disabled: ' + selector);
      const box = await button.boundingBox();
      assert(box, 'Missing bounds: ' + selector);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }

    const roomCards = () =>
      page
        .locator('#roomList button')
        .evaluateAll((buttons) =>
          buttons.map((button) => ({ room: button.dataset.room, available: !button.disabled }))
        );
    const savedMilestones = () =>
      page.evaluate(() =>
        Object.keys(localStorage)
          .filter((key) => key.startsWith('vesper-room-v1-restored-room-'))
          .sort()
      );

    await page.goto(url.href);
    await boot();
    report.renderer = await page.evaluate(() => document.body.dataset.renderer);
    assert.equal(report.renderer, renderer);
    const titles = rooms.map(([room]) => room);
    const cards = await roomCards();
    assert.deepEqual(
      cards.map((card) => card.room),
      titles
    );
    assert.deepEqual(
      cards.filter((card) => card.available).map((card) => card.room),
      ['study']
    );
    assert.deepEqual(await savedMilestones(), []);
    await click('[data-room="study"]');

    for (const [index, [room, mechanism]] of rooms.entries()) {
      await until('room ready');
      assert.equal(await page.evaluate(() => window.roomInspect().room), room);
      if (index === 0) {
        await until('tutorial arrow');
        await step(12);
        const guide = await page.evaluate(() => window.roomInspect().guide);
        const magnitude = Math.hypot(guide.dx, guide.dy);
        await page.mouse.move(guide.x, guide.y);
        await page.mouse.down();
        await page.mouse.move(guide.x + (108 * guide.dx) / magnitude, guide.y + (108 * guide.dy) / magnitude, {
          steps: 12
        });
        await page.mouse.up();
        await step(15);
        assert.equal(await page.evaluate(() => window.roomInspect().moves), 1, 'Guided drag did not commit');
        await until('tutorial arrow');
        await page.locator('#room').focus();
        await page.keyboard.press('Enter');
      } else {
        await click('#autoAssemble');
      }
      await until('mechanism ready');
      assert.equal(await page.evaluate(() => window.objectInspect().id), mechanism);

      if (index === 0) {
        const tilePositions = () => page.evaluate(() => window.objectInspect().controls.map((tile) => tile.value));
        const before = await tilePositions();
        const tile = await page.evaluate(() => window.objectInspect().hint.id);
        await page.locator('[data-control="' + tile + '"]').focus();
        await page.keyboard.press('Enter');
        await step(9);
        assert.notDeepEqual(await tilePositions(), before, 'Portrait tile did not slide');
      }
      if (room === 'post' || room === 'tower') {
        await click('#installationHint');
        await step(2);
        assert(await page.evaluate(() => !!window.objectInspect().diagnostic), 'Diagnostic missing in ' + room);
      }
      if (room === 'gamesroom') {
        await click('#autoLose');
        await until('rewind offer', 3600);
        await click('#matchRewind');
        await until('match restored', 1900);
      }
      await click('#autoAssemble');
      await until('key exposed', 5000);
      await page.locator('#takeKey').focus();
      await page.keyboard.press('Enter');
      await until('carrying key', 25);
      await until('key in lock', 100);
      await until('open door', 80);

      const next = rooms[index + 1];
      await until(next ? 'next room' : 'ending', 200);
      if (next) assert.equal(await page.evaluate(() => window.roomInspect().room), next[0]);
      const expected = titles
        .slice(0, index + 1)
        .map((id) => 'vesper-room-v1-restored-room-' + id)
        .sort();
      assert.deepEqual(await savedMilestones(), expected);
      report.rooms.push({ room, mechanism, destination: next?.[0] || 'The End' });
      console.log(room + ' / ' + mechanism + ' → ' + (next?.[0] || 'The End'));
    }

    const endingButtons = await page
      .locator('#sheetButtons button')
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')));
    assert(endingButtons.includes('Choose a room') && endingButtons.includes('Play again'));
    await page.getByRole('button', { name: 'Choose a room', exact: true }).focus();
    await page.keyboard.press('Enter');
    await step(1);
    assert((await roomCards()).every((card) => card.available));
    await page.reload();
    await boot();
    assert((await roomCards()).every((card) => card.available));
    await click('[data-room="study"]');
    await until('room ready');
    assert.equal(await page.evaluate(() => window.roomInspect().moves), 0);
    assert.equal(await page.evaluate(() => window.roomInspect().trail.length), 2);
    assert.deepEqual(report.browserErrors, []);
    assert.deepEqual(report.externalRequests, []);
    report.status = 'passed';
    console.log('Passed all eight rooms, the loss and rewind, key pickups, doors and replay after reload.');
  } catch (error) {
    report.status = 'failed';
    report.error = String(error.stack || error);
    console.error(report.error);
    process.exitCode = 1;
  } finally {
    await browser.close();
    if (reportPath) {
      await mkdir(dirname(reportPath), { recursive: true });
      await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    }
  }
}

runCampaign().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
