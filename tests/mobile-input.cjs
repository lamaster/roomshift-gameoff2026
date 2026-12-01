const assert = require('node:assert/strict');

function chromiumInput(session, fingers = 0, right = false) {
  const send = (phase, p, time) => {
    const timestamp = time === undefined ? undefined : time / 1000;
    if (fingers) {
      const points = Array.from({ length: fingers }, (_, i) => ({ x: p.x, y: p.y + 42 * i, id: i + 1 }));
      return session.send('Input.dispatchTouchEvent', {
        timestamp,
        type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[phase],
        touchPoints: phase === 'up' ? [] : points
      });
    }
    return session.send('Input.dispatchMouseEvent', {
      timestamp,
      type: { down: 'mousePressed', move: 'mouseMoved', up: 'mouseReleased' }[phase],
      x: p.x,
      y: p.y,
      button: phase === 'move' ? 'none' : right ? 'right' : 'left',
      buttons: phase === 'up' ? 0 : right ? 2 : 1
    });
  };
  return {
    down: (p, t) => send('down', p, t),
    move: (p, t) => send('move', p, t),
    up: (p, t) => send('up', p, t)
  };
}

async function checkResolution(page, mobile) {
  const picker = page.locator('#renderScale');
  for (const scale of [1, 0.75, 0.5]) {
    await picker.selectOption(String(scale));
    const sizes = await page.locator('#room').evaluate((c) => ({
      css: [c.clientWidth, c.clientHeight],
      pixels: [c.width, c.height],
      dpr: window.devicePixelRatio
    }));
    assert(sizes.dpr > 1);
    assert.deepEqual(
      sizes.pixels,
      sizes.css.map((v) => Math.floor(v * scale * (mobile ? 1 : sizes.dpr)))
    );
    assert.equal(await page.locator('#renderSize').textContent(), sizes.pixels.join(' × '));
  }
}

async function checkMobileGestures(page, input) {
  const sound = page.locator('#sound');
  const box = await sound.boundingBox();
  const tap = () => page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  const initial = await sound.getAttribute('aria-label');
  await tap();
  assert.notEqual(await sound.getAttribute('aria-label'), initial);
  await tap();
  assert.equal(await sound.getAttribute('aria-label'), initial, 'Both taps must operate the button');
  const styles = await page.evaluate(() => {
    const style = (selector) => getComputedStyle(document.querySelector(selector));
    return {
      select: style('.room-card').webkitUserSelect,
      room: style('#room').touchAction,
      scroll: style('.catalogue-scroll').touchAction,
      callout: style('#room').getPropertyValue('-webkit-touch-callout')
    };
  });
  assert.equal(styles.select, 'none');
  assert.equal(styles.room, 'none');
  assert.equal(styles.scroll, 'pan-y');
  if (styles.callout) assert.equal(styles.callout, 'none');
  assert(await page.evaluate(() => getSelection().isCollapsed && visualViewport.scale === 1));
  if (input) {
    const original = page.viewportSize();
    await page.setViewportSize({ width: 375, height: 410 });
    const catalogue = page.locator('.catalogue-scroll');
    const box = await catalogue.boundingBox();
    const from = { x: box.x + box.width * 0.25, y: box.y + box.height * 0.58 };
    await input.down(from);
    for (let i = 1; i <= 5; i++) await input.move({ x: from.x, y: from.y - i * 18 });
    await input.up(from);
    await page.waitForFunction(() => document.querySelector('.catalogue-scroll').scrollTop > 8);
    await page.setViewportSize(original);
  }
}

async function checkMaze(page, input) {
  const state = () =>
    page.evaluate(() => {
      const s = window.objectInspect();
      return {
        position: s.mounted.find((o) => o.id === 'dollhouse').state.slice(0, 2),
        ...s.instrument.find((h) => h.id === 'stud')
      };
    });
  const between = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  await page.waitForFunction(
    () => {
      const s = window.objectInspect();
      return s.id === 'dollhouse' && s.ready && !s.staged && s.sequence === 'idle';
    },
    null,
    { timeout: 90000 }
  );
  const start = await state();
  assert.deepEqual(start.position, [0, 3]);
  const right = start.targets.find((t) => t.value === 28).point;
  const outside = between(start.point, right, 2.35);
  const grab = between(start.point, right, 0.12);
  await input.down(grab);
  await input.move(outside);
  const corner = await state();
  assert.deepEqual(corner.position, [1, 3], 'The stud must stop at the wall');
  const up = corner.targets.find((t) => t.value === 37).point;
  const partway = { x: outside.x + (up.x - corner.point.x) * 0.72, y: outside.y + (up.y - corner.point.y) * 0.72 };
  await input.move(partway);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const held = await state();
  assert.deepEqual(held.position, [1, 3]);
  const span = Math.hypot(up.x - corner.point.x, up.y - corner.point.y);
  const progress = Math.hypot(held.point.x - corner.point.x, held.point.y - corner.point.y) / span;
  assert(
    progress > 0.52 && progress < 0.9,
    'Stud must follow the vertical groove with the pointer beyond the wall: ' +
      JSON.stringify({ progress, grab, outside, partway, corner: corner.point, up, held: held.point })
  );
  await input.up(grab); // A stale release coordinate must not steer the stud back.
  await page.waitForFunction(({ x, y }) => {
    const h = window.objectInspect().instrument.find((h) => h.id === 'stud');
    return Math.hypot(h.point.x - x, h.point.y - y) < 1;
  }, up);
  assert.deepEqual((await state()).position, [1, 4], 'Release must choose the nearer end of the occupied groove');

  const back = (await state()).targets.find((t) => t.value === 28).point;
  await input.down(up);
  await input.move(between(up, back, 0.35));
  await input.up(back);
  assert.deepEqual((await state()).position, [1, 4], 'A short pull must stay at the same junction');
  await page.locator('#room').focus();
  await page.keyboard.press('ArrowDown');
  assert.deepEqual((await state()).position, [1, 3], 'Keyboard navigation must still traverse an open rail');
}

async function checkLook(page, input, testPuzzleView = true) {
  // The assembled-room view accepts both a right drag and touch, and has no tutorial camera animation.
  await page.locator('#assembled').click();
  await page.waitForFunction(() => window.roomInspect().mode === 'reference');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => {
    window.addEventListener('pointerup', () => {
      window.angleAtRelease = window.roomInspect().orientation[0];
    });
  });
  const yaw = () => page.evaluate(() => window.roomInspect().orientation[0]);
  const swipe = async (direction) => {
    const start = { x: 210, y: 198 },
      time = Date.now();
    await input.down(start, time);
    for (let i = 1; i <= 4; i++) {
      await input.move({ x: start.x + direction * 13 * i, y: start.y }, time + 16 * i);
      if (i < 4) await page.waitForTimeout(14);
    }
    return { x: start.x + direction * 52, y: start.y, time: time + 64 };
  };
  for (const dir of [1, -1]) {
    const end = await swipe(dir);
    await input.up(end, end.time + 4);
    await page.waitForFunction(
      (d) => (window.roomInspect().orientation[0] - window.angleAtRelease) * d > 0.009,
      dir,
      { timeout: 5000 }
    );
    // Grabbing the view again must stop the coast immediately.
    await input.down(end);
    const stopped = await yaw();
    await page.waitForTimeout(140);
    assert(Math.abs((await yaw()) - stopped) < 0.0001);
    await input.up(end);
  }
  const flick = await swipe(1);
  await input.up(flick, flick.time + 4);
  const released = await page.evaluate(() => window.angleAtRelease);
  await page.waitForTimeout(720);
  const settled = await yaw();
  assert(settled > released + 0.009 && settled < released + 0.48);
  await page.waitForTimeout(100);
  assert(Math.abs((await yaw()) - settled) < 0.002, 'The coast should come to rest');
  const end = await swipe(1);
  await page.waitForTimeout(170);
  await input.up(end, end.time + 170);
  const stationary = await yaw();
  await page.waitForTimeout(150);
  assert(Math.abs((await yaw()) - stationary) < 0.0001, 'Releasing after a pause should keep the view still');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const last = await swipe(-1);
  await input.up(last, last.time + 4);
  const quiet = await yaw();
  await page.waitForTimeout(130);
  assert(Math.abs((await yaw()) - quiet) < 0.0001, 'Reduced motion must suppress the coast');
  await page.locator('#assembled').click();
  await page.waitForFunction(() => window.roomInspect().mode === 'play');
  if (testPuzzleView) {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const moves = await page.evaluate(() => window.roomInspect().moves);
    const end = await swipe(1);
    await input.up(end, end.time + 4);
    await page.waitForFunction(() => window.roomInspect().orientation[0] - window.angleAtRelease > 0.009, null, {
      timeout: 5000
    });
    assert.equal(
      await page.evaluate(() => window.roomInspect().moves),
      moves,
      'Looking around must not turn a layer'
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
  }
}

module.exports = { checkLook, checkMaze, checkResolution, checkMobileGestures, chromiumInput };
