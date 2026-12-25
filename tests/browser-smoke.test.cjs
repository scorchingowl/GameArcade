const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/tmp/gamearcade-browser/node_modules/playwright');

test('real mobile browser runs local Pong without the online service', async () => {
  const pages = { '/': fs.readFileSync(path.join(__dirname, '..', 'index.html')), '/index.html': fs.readFileSync(path.join(__dirname, '..', 'index.html')), '/pong.html': fs.readFileSync(path.join(__dirname, '..', 'pong.html')), '/siam.html': fs.readFileSync(path.join(__dirname, '..', 'siam.html')) };
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(pages[new URL(req.url, 'http://localhost').pathname] || pages['/']);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    // Deliberately block Supabase: local play must not depend on the online service.
    await page.route('**/supabase-js@2', route => route.abort());
    await page.goto(`http://127.0.0.1:${server.address().port}/pong.html`);

    const ball = page.locator('#ball');
    const beforeBall = await ball.evaluate(el => el.style.left);
    await page.getByRole('button', { name: 'Start game' }).tap();
    await page.waitForTimeout(250);
    const afterBall = await ball.evaluate(el => el.style.left);
    assert.notEqual(afterBall, beforeBall, 'Start should move the ball in a real browser');

    const paddle = page.locator('#pad1');
    const beforePaddle = await paddle.evaluate(el => el.style.top);
    await page.getByRole('button', { name: 'Player 1 move up' }).tap();
    const afterPaddle = await paddle.evaluate(el => el.style.top);
    assert.notEqual(afterPaddle, beforePaddle, 'touching the P1 control should move its paddle');

    // Two independent pointers must be able to drag opposite paddles at once.
    const beforeP1 = await page.locator('#pad1').evaluate(el => el.style.top);
    const beforeP2 = await page.locator('#pad2').evaluate(el => el.style.top);
    await page.locator('#arena').evaluate(el => {
      const r = el.getBoundingClientRect();
      const fire = (type, id, x, y) => el.dispatchEvent(new PointerEvent(type, {
        pointerId: id, pointerType: 'touch', isPrimary: id === 101,
        bubbles: true, cancelable: true, clientX: x, clientY: y
      }));
      fire('pointerdown', 101, r.left + 18, r.top + r.height * .78);
      fire('pointerdown', 202, r.right - 18, r.top + r.height * .22);
      fire('pointermove', 101, r.left + 18, r.top + r.height * .68);
      fire('pointermove', 202, r.right - 18, r.top + r.height * .32);
      fire('pointerup', 101, r.left + 18, r.top + r.height * .68);
      fire('pointerup', 202, r.right - 18, r.top + r.height * .32);
    });
    assert.notEqual(await page.locator('#pad1').evaluate(el => el.style.top), beforeP1, 'first pointer should move Player 1');
    assert.notEqual(await page.locator('#pad2').evaluate(el => el.style.top), beforeP2, 'second pointer should move Player 2');

    // Two separate fingers must also hold the two on-screen controls simultaneously.
    const buttonP1 = await page.locator('#pad1').evaluate(el => el.style.top);
    const buttonP2 = await page.locator('#pad2').evaluate(el => el.style.top);
    const p1Up = page.getByRole('button', { name: 'Player 1 move up' });
    const p2Down = page.getByRole('button', { name: 'Player 2 move down' });
    await p1Up.evaluate(el => el.dispatchEvent(new PointerEvent('pointerdown', {
      pointerId: 301, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true
    })));
    await p2Down.evaluate(el => el.dispatchEvent(new PointerEvent('pointerdown', {
      pointerId: 302, pointerType: 'touch', isPrimary: false, bubbles: true, cancelable: true
    })));
    await page.waitForTimeout(150);
    await p1Up.evaluate(el => el.dispatchEvent(new PointerEvent('pointerup', {
      pointerId: 301, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true
    })));
    await p2Down.evaluate(el => el.dispatchEvent(new PointerEvent('pointerup', {
      pointerId: 302, pointerType: 'touch', isPrimary: false, bubbles: true, cancelable: true
    })));
    assert.notEqual(await page.locator('#pad1').evaluate(el => el.style.top), buttonP1, 'first finger should hold Player 1 control');
    assert.notEqual(await page.locator('#pad2').evaluate(el => el.style.top), buttonP2, 'second finger should hold Player 2 control');

    await page.goto(`http://127.0.0.1:${server.address().port}/siam.html`);
    assert.equal(await page.locator('#board .cell').count(), 25, 'Siam should render a 5x5 board');
    assert.equal(await page.locator('#board .rock').count(), 3, 'Siam should start with three rocks');
    await page.locator('#selectElephant').tap();
    await page.locator('#board .cell').nth(0).tap();
    assert.match(await page.locator('#board .cell').nth(0).getAttribute('aria-label'), /Elephant facing up/);
    assert.match(await page.locator('#turnLabel').textContent(), /Rhinos' turn/, 'Elephants should move first');
    assert.deepEqual(pageErrors, [], 'the page should not throw JavaScript errors');
    await context.close();
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});


test('published home page links to the separate Pong game page on mobile', { skip: !process.env.GAMEARCADE_URL }, async () => {
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.route('**/supabase-js@2', route => route.abort());
    await page.goto(process.env.GAMEARCADE_URL + '?live-check=' + Date.now(), { waitUntil: 'networkidle' });

    assert.equal(await page.title(), 'Scorched Owl Arcade', 'home page should load');
    await page.getByRole('link', { name: 'Play Pong' }).tap();
    await page.waitForURL('**/pong.html');
    const ball = page.locator('#ball');
    const beforeBall = await ball.evaluate(el => el.style.left);
    await page.locator('#start').tap();
    await page.waitForTimeout(250);
    assert.notEqual(await ball.evaluate(el => el.style.left), beforeBall, 'published Pong should start and move');

    const paddle = page.locator('#pad1');
    const beforePaddle = await paddle.evaluate(el => el.style.top);
    await page.getByRole('button', { name: 'Player 1 move up' }).tap();
    assert.notEqual(await paddle.evaluate(el => el.style.top), beforePaddle, 'published paddle control should respond');

    await page.goto(process.env.GAMEARCADE_URL + '?siam-check=' + Date.now(), { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: 'Play Siam' }).tap();
    await page.waitForURL('**/siam.html');
    assert.equal(await page.locator('#board .cell').count(), 25, 'published Siam should show a 5x5 board');
    assert.equal(await page.locator('#board .rock').count(), 3, 'published Siam should show three starting rocks');
    await page.locator('#selectElephant').tap();
    await page.locator('#board .cell').nth(0).tap();
    assert.match(await page.locator('#turnLabel').textContent(), /Rhinos' turn/, 'published Siam should accept the first move');
    assert.deepEqual(pageErrors, [], 'published page should not throw JavaScript errors');
    await context.close();
  } finally {
    if (browser) await browser.close();
  }
});
