const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/tmp/gamearcade-browser/node_modules/playwright');


test('first-visit privacy introduction is staged, remembers rejection and allows settings changes', async () => {
  const pages = {
    '/': fs.readFileSync(path.join(__dirname, '..', 'index.html')),
    '/analytics-consent.js': fs.readFileSync(path.join(__dirname, '..', 'analytics-consent.js')),
    '/site-nav.js': fs.readFileSync(path.join(__dirname, '..', 'site-nav.js')),
    '/adsense.js': fs.readFileSync(path.join(__dirname, '..', 'adsense.js'))
  };
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    res.writeHead(200, { 'content-type': pathname.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8' });
    res.end(pages[pathname] || pages['/']);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const analyticsRequests = [];
    const adRequests = [];
    page.on('request', request => {
      if (request.url().includes('googletagmanager.com/gtag/js')) analyticsRequests.push(request.url());
      if (request.url().includes('pagead2.googlesyndication.com')) adRequests.push(request.url());
    });
    await page.route('**/googletagmanager.com/**', route => route.abort());
    await page.goto('http://127.0.0.1:' + server.address().port + '/');
    const dialog = page.locator('.owl-privacy-dialog');
    assert.equal(await dialog.isVisible(), true, 'first visit must show the full-screen privacy introduction');
    assert.equal(await dialog.getAttribute('open') !== null, true, 'the introduction must be modal');
    assert.equal(await dialog.locator('[data-step="choices"]').isVisible(), false, 'the detailed choices must not all appear at once');
    await dialog.getByRole('button', { name: 'Continue to privacy choices' }).tap();
    assert.equal(await dialog.locator('[data-step="welcome"]').isVisible(), false);
    assert.equal(await dialog.locator('[data-step="choices"]').isVisible(), true);
    assert.match(await dialog.innerText(), /Advertising[\s\S]*certified consent prompt/);
    await dialog.getByRole('button', { name: 'Reject analytics' }).tap();
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await page.evaluate(() => localStorage.getItem('scorchedowl-analytics-consent')), 'rejected');
    assert.equal(await page.evaluate(() => localStorage.getItem('scorchedowl-privacy-intro-v1')), 'complete');
    await page.waitForTimeout(100);
    assert.equal(analyticsRequests.length, 0, 'rejecting analytics must not load GA4');
    assert.equal(adRequests.length, 0, 'AdSense must remain disabled until a certified CMP and publisher ID are configured');
    await page.reload();
    assert.equal(await dialog.isVisible(), false, 'a saved rejection must not trigger the screen again on reload');
    await page.getByRole('button', { name: 'Privacy & cookies' }).tap();
    assert.equal(await dialog.isVisible(), true, 'visitors must be able to reopen privacy choices');
    await dialog.getByRole('button', { name: 'Allow analytics' }).tap();
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => localStorage.getItem('scorchedowl-analytics-consent')), 'accepted');
    assert.equal(analyticsRequests.length, 1, 'analytics should load only after the visitor opts in');
    assert.equal(await dialog.isVisible(), false);
    await context.close();
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

test('real mobile browser runs local Pong without the online service', async () => {
  const pages = { '/': fs.readFileSync(path.join(__dirname, '..', 'index.html')), '/index.html': fs.readFileSync(path.join(__dirname, '..', 'index.html')), '/pong.html': fs.readFileSync(path.join(__dirname, '..', 'pong.html')), '/goldshunt.html': fs.readFileSync(path.join(__dirname, '..', 'goldshunt.html')), '/hive.html': fs.readFileSync(path.join(__dirname, '..', 'hive.html')), '/letter-magnets.html': fs.readFileSync(path.join(__dirname, '..', 'letter-magnets.html')), '/letter-magnets.js': fs.readFileSync(path.join(__dirname, '..', 'letter-magnets.js')), '/room-ui.js': fs.readFileSync(path.join(__dirname, '..', 'room-ui.js')), '/site-nav.js': fs.readFileSync(path.join(__dirname, '..', 'site-nav.js')), '/adsense.js': fs.readFileSync(path.join(__dirname, '..', 'adsense.js')), '/analytics-consent.js': fs.readFileSync(path.join(__dirname, '..', 'analytics-consent.js')) };
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    res.writeHead(200, { 'content-type': pathname.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8' });
    res.end(pages[pathname] || pages['/']);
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
    await context.addInitScript(() => { localStorage.setItem('scorchedowl-privacy-intro-v1', 'complete'); localStorage.setItem('scorchedowl-analytics-consent', 'rejected'); });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    // Deliberately block Supabase: local play must not depend on the online service.
    await page.route('**/supabase-js@2', route => route.abort());
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    const wheel = page.locator('#game-wheel');
    await page.waitForFunction(() => document.querySelectorAll('#game-wheel .wheel-game-icon').length === 3);
    const iconRadii = await page.locator('#game-wheel .wheel-game-icon').evaluateAll((icons) => {
      const wheelRect = document.querySelector('#game-wheel').getBoundingClientRect();
      const cx = wheelRect.left + wheelRect.width / 2;
      const cy = wheelRect.top + wheelRect.height / 2;
      return icons.map(icon => {
        const r = icon.getBoundingClientRect();
        return Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
      });
    });
    const motionParts = await page.evaluate(() => ({
      pongBall: getComputedStyle(document.querySelector('.wheel-pong-ball')).animationName,
      dwarf: getComputedStyle(document.querySelector('.wheel-dwarf')).animationName,
      rock: getComputedStyle(document.querySelector('.wheel-gold-nuggets')).animationName,
      insectLegs: [...document.querySelectorAll('.wheel-insect-leg')].map(el => ({name:getComputedStyle(el).animationName, origin:getComputedStyle(el).transformOrigin, side:el.classList.contains('wheel-insect-leg-left')?'left':'right', path:el.querySelector('path')?.getAttribute('d')})),
      pongBalls: document.querySelectorAll('.wheel-icon-pong circle').length,
      pongMovingBalls: document.querySelectorAll('.wheel-icon-pong .wheel-pong-ball').length,
      miningHelmet: document.querySelectorAll('.wheel-mining-helmet path').length,
      dwarfBeard: document.querySelectorAll('.wheel-dwarf-beard').length,
      cowboyHat: document.querySelectorAll('.wheel-cowboy-hat path').length,
      cowboyHead: document.querySelectorAll('.wheel-cowboy-head').length
    }));
    assert.equal(motionParts.pongBalls, 1, 'the Pong bat illustration should contain only one ball');
    assert.equal(motionParts.pongMovingBalls, 1, 'the single Pong ball should be the animated ball');
    assert.equal(motionParts.pongBall, 'owl-pong-ball', 'the Pong ball should travel back and forth over the paddle');
    assert.equal(motionParts.dwarf, 'owl-dwarf-work', 'the GoldShunt dwarf should animate its pushing motion');
    assert.equal(motionParts.rock, 'owl-gold-glint', 'the GoldShunt gold nuggets should visibly shift when pushed');
    assert.equal(motionParts.insectLegs.length, 6, 'the Hexwild insect should have six separately animated legs');
    assert.ok(motionParts.insectLegs.every(leg => leg.name === 'owl-insect-step' || leg.name === 'owl-insect-step-reverse'), 'all six insect legs should animate in alternating directions');
    assert.ok(motionParts.insectLegs.every(leg => leg.path?.startsWith('M 0 0 ')), 'each insect leg path should begin at its body attachment point');
    assert.ok(motionParts.insectLegs.filter(leg => leg.side === 'left').every(leg => Number.parseFloat(leg.origin) > 0), 'left legs should rotate from the right-hand end of their local path at the thorax');
    assert.ok(motionParts.insectLegs.filter(leg => leg.side === 'right').every(leg => Number.parseFloat(leg.origin) === 0), 'right legs should rotate from the left-hand end of their local path at the thorax');
    assert.equal(iconRadii.length, 3, 'the wheel should contain all three game icons');
    for (const radius of iconRadii) {
      assert.ok(radius > 65 && radius < 135, `each animated icon must stay inside its wheel wedge, away from the hub and rim (radius was ${radius.toFixed(1)}px)`);
    }
    assert.equal(await wheel.locator('a[aria-label="Play Pong"]').getAttribute('href'), 'pong.html');
    await page.goto(`http://127.0.0.1:${server.address().port}/pong.html`);

    const mainNav = page.locator('#arcade-main-nav');
    assert.equal(await page.locator('.arcade-nav-toggle').count(), 0, 'navigation should not use a collapsed menu toggle');
    assert.equal(await mainNav.isVisible(), true, 'all mobile navigation links should be visible by default');
    assert.equal(await mainNav.locator('a').count(), 6, 'Home, three two-player games and both casual games should be available');
    assert.equal(await mainNav.locator('a[aria-current="page"]').textContent(), 'Pong', 'current game should be highlighted');
    assert.equal(await mainNav.locator('.arcade-nav-group').count(), 2, 'navigation should group the two-player and casual games');
    assert.equal(await mainNav.locator('.arcade-nav-group').first().evaluate(el => el.open), false, 'dropdowns should stay collapsed to keep the game high on mobile');
    await mainNav.locator('.arcade-nav-group').first().locator('summary').tap();
    assert.equal(await mainNav.locator('.arcade-nav-group').first().locator('a').first().isVisible(), true, 'the two-player dropdown should expand on tap');
    await mainNav.locator('.arcade-nav-group').first().locator('summary').tap();
    assert.equal(await mainNav.locator('.arcade-nav-group').first().locator('a').count(), 3, 'the two-player menu should contain Pong, GoldShunt and Hexwild');
    // Direction-aware navigation hides on downward movement and returns on upward
    // movement only when it can sit fully above the game rather than covering it.
    const maxScroll = await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      return document.documentElement.scrollHeight - window.innerHeight;
    });
    assert.ok(maxScroll > 70, 'the mobile page should have enough content to test scroll navigation');
    await page.evaluate(y => window.scrollTo(0, y), maxScroll);
    await page.waitForFunction(y => Math.abs(window.scrollY - y) < 2, maxScroll);
    await page.waitForFunction(() => document.querySelector('header.top').classList.contains('nav-hidden'));
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('header.top')).opacity) < 0.05);
    assert.ok(await page.locator('header.top').evaluate(el => Number(getComputedStyle(el).opacity) < 0.05), 'navigation should fade out while scrolling down');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => window.scrollY === 0);
    await page.waitForFunction(() => !document.querySelector('header.top').classList.contains('nav-hidden'));
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('header.top')).opacity) > 0.95);
    assert.ok(await page.locator('header.top').evaluate(el => Number(getComputedStyle(el).opacity) > 0.95), 'navigation should reappear when scrolling up above the game');
    const navBox = await page.locator('header.top').boundingBox();
    const gameBox = await page.locator('#arena').boundingBox();
    assert.ok(navBox.y + navBox.height <= gameBox.y, 'navigation must remain entirely above the game window');
    await page.evaluate(y => window.scrollTo(0, y), maxScroll);
    await page.waitForFunction(() => document.querySelector('header.top').classList.contains('nav-hidden'));
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('header.top')).opacity) < 0.05);
    assert.ok(await page.locator('header.top').evaluate(el => Number(getComputedStyle(el).opacity) < 0.05), 'navigation should fade out again on the next downward scroll');

    await page.goto(`http://127.0.0.1:${server.address().port}/pong.html`);
    // A same-page navigation can preserve the prior scroll offset in mobile Chromium.
    // Measure the initial game position from the top of the document, not the previous nav-test scroll.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(80);
    const pongArenaBox = await page.locator('#arena').boundingBox();
    assert.ok(pongArenaBox.y < 420, 'Pong court should appear near the top of a mobile screen');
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

    // A paddle hit should accelerate the ball and use both impact position and paddle motion.
    await page.evaluate(() => {
      cancelAnimationFrame(raf);
      state.running = false;
      state.bx = .84;
      const arena = document.querySelector('#arena').getBoundingClientRect();
      const paddle = document.querySelector('#pad2').getBoundingClientRect();
      state.by = (paddle.top + paddle.height / 2 - arena.top) / arena.height;
      state.vx = .6;
      state.vy = 0;
      paddleVelocity2 = -1;
      last = performance.now();
      state.running = true;
      raf = requestAnimationFrame(loop);
    });
    await page.waitForFunction(() => state.vx < 0, undefined, { timeout: 2000 });
    const rebound = await page.evaluate(() => ({ vx: state.vx, vy: state.vy, speed: Math.hypot(state.vx, state.vy), lastHit: state.lastHit, ballBackground: document.querySelector('#ball').style.background }));
    assert.ok(rebound.vx < 0, 'the ball should rebound away from the right paddle');
    assert.ok(rebound.vy > 0, 'an upward-moving paddle should impart downward spin at a centred hit');
    assert.ok(rebound.speed > .6, 'the ball should speed up after a paddle hit');
    assert.equal(rebound.lastHit, 'p2', 'the ball should remember the last hitter');
    assert.match(rebound.ballBackground, /181, 138, 255/, 'the ball should take on the last hitter\'s purple colour');
    assert.match(await page.locator('#pad1').evaluate(el => getComputedStyle(el).backgroundColor), /112, 227, 155/, 'Player 1 paddle should be green');
    assert.match(await page.locator('#pad2').evaluate(el => getComputedStyle(el).backgroundColor), /181, 138, 255/, 'Player 2 paddle should be purple');
    await page.locator('#reset').tap();

    // A stationary paddle's upper edge should also change the rebound direction.
    await page.evaluate(() => {
      state.bx = .84;
      state.by = .12 + .81 * state.y2 - .075;
      state.vx = .6;
      state.vy = 0;
      state.spin = 0;
      state.lastHit = null;
      paddleVelocity2 = 0;
      last = performance.now();
      state.running = true;
      raf = requestAnimationFrame(loop);
    });
    await page.waitForFunction(() => state.vx < 0, undefined, { timeout: 2000 });
    const edgeRebound = await page.evaluate(() => ({ vy: state.vy, speed: Math.hypot(state.vx, state.vy) }));
    assert.ok(edgeRebound.vy < 0, 'hitting the upper part of a stationary paddle should send the ball upwards');
    assert.ok(edgeRebound.speed > .6, 'the upper-edge hit should retain rally acceleration');
    await page.locator('#reset').tap();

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

    await page.goto(`http://127.0.0.1:${server.address().port}/goldshunt.html?test=1`);
    // Entering from an occupied edge must push the line inward.
    await page.evaluate(() => window.__goldshuntTest.setPosition([{x:0,y:2,type:'R',dir:0}],'E'));
    await page.locator('#manual-controls summary').tap();
    await page.locator('#selectDwarf').tap();
    await page.locator('#rotateRight').tap();
    await page.locator('#board .cell').nth(10).tap();
    let goldshuntState = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(goldshuntState.board[10].type, 'E', 'the entering Dwarf should occupy the edge square');
    assert.equal(goldshuntState.board[11].type, 'R', 'the Cowboy should be pushed one square inward');

    // An opposing-facing animal cancels the pusher's strength.
    await page.evaluate(() => window.__goldshuntTest.setPosition([
      {x:0,y:2,type:'E',dir:1},{x:1,y:2,type:'R',dir:3},{x:2,y:2,type:'rock'}
    ],'E'));
    await page.evaluate(() => window.__goldshuntTest.select(10));
    await page.locator('#board .cell').nth(11).tap();
    goldshuntState = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(goldshuntState.board[11].type, 'R', 'an opposing-facing animal should stop the push');
    assert.equal(goldshuntState.board[12].type, 'rock', 'a blocked push must not move the rock');

    // The closest animal facing the push direction, not necessarily the mover, wins.
    await page.evaluate(() => window.__goldshuntTest.setPosition([
      {x:2,y:2,type:'E',dir:1},{x:3,y:2,type:'R',dir:1},{x:4,y:2,type:'rock'}
    ],'E'));
    await page.evaluate(() => window.__goldshuntTest.select(12));
    await page.locator('#board .cell').nth(13).tap();
    goldshuntState = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(goldshuntState.winner, 'R', 'the nearest Cowboy facing the push direction should receive the win');

    await page.goto(`http://127.0.0.1:${server.address().port}/goldshunt.html?test=1`);
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => window.scrollY === 0);
    assert.equal(await page.locator('#board .cell').count(), 25, 'GoldShunt should render a 5x5 board');
    assert.equal(await page.locator('#manual-controls').evaluate(el => el.open), false, 'manual controls should be collapsed by default');
    assert.deepEqual(await page.locator('.bottom button').evaluateAll(els => els.map(el => el.id)), ['undo', 'returnSupply', 'endTurn', 'newGame'], 'below-board actions should be ordered Undo, Return to reserve, End turn, then New game');
    assert.ok((await page.locator('.bottom').boundingBox()).y > (await page.locator('#board').boundingBox()).y, 'turn actions should appear below the game board');
    const goldshuntBoardBox = await page.locator('#board').boundingBox();
    assert.ok(goldshuntBoardBox.y < 420, `GoldShunt board should appear in the upper half of a mobile screen (y=${goldshuntBoardBox.y})`);

    assert.equal(await page.locator('#board .rock').count(), 3, 'GoldShunt should start with three gold nuggets');
    assert.equal(await page.locator('#board .gold-nugget').count(), 3, 'the three central pieces should be drawn as gold nuggets');
    assert.equal(await page.locator('#board .gold-nugget').count(), 3, 'all three central gold pieces should render as nuggets');
    await page.evaluate(() => window.__goldshuntTest.setPosition([{x:0,y:0,type:'E',dir:1},{x:4,y:4,type:'R',dir:3}],'E'));
    assert.equal(await page.locator('.dwarf-icon svg .mining-helmet').count(), 1, 'the in-game dwarf piece should use a mining helmet');
    assert.equal(await page.locator('.dwarf-icon svg .dwarf-beard').count(), 1, 'the in-game dwarf piece should show a beard');
    assert.equal(await page.locator('.cowboy-icon svg .cowboy-hat').count(), 1, 'the in-game cowboy piece should use a broad hat');
    assert.equal(await page.locator('#board .cell').nth(0).locator('.dwarf-icon').evaluate(el => el.style.getPropertyValue('--facing-rotation')), '270deg', 'a dwarf moving right should have its icon facing right');
    assert.equal(await page.locator('#board .cell').nth(24).locator('.cowboy-icon').evaluate(el => el.style.getPropertyValue('--facing-rotation')), '90deg', 'a cowboy moving left should have its icon facing left');
    await page.goto(`http://127.0.0.1:${server.address().port}/goldshunt.html?test=1`);
    await page.evaluate(() => window.__goldshuntTest.setPosition([{x:1,y:1,type:'E',dir:0},{x:4,y:4,type:'E',dir:0}],'E'));
    await page.locator('#board .cell').nth(6).tap();
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).board[6].dir, 0, 'the first tap should select a piece without rotating it');
    assert.equal(await page.locator('#board .cell').nth(6).getAttribute('class').then(v => v.includes('selected')), true, 'the first tap should visibly select the piece');
    await page.locator('#board .cell').nth(6).tap();
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).board[6].dir, 1, 'the second tap on the selected piece should rotate it clockwise');
    assert.equal(await page.locator('.direction-pad button').nth(0).isDisabled(), false, 'direction controls must be enabled for the selected piece');
    await page.locator('.manual-controls summary').tap();
    await page.locator('.direction-pad button[data-dir="0"]').tap();
    assert.match(await page.locator('#board .cell').nth(6).getAttribute('aria-label'), /Dwarf facing up/, 'direction controls should update the selected piece after its action');
    await page.locator('#board .cell').nth(6).tap();
    await page.locator('#board .cell').nth(6).tap();
    await page.locator('#board .cell').nth(24).tap();
    const repeatedRotation = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(repeatedRotation.board[6].dir, 2, 'tapping the same piece repeatedly should rotate it clockwise each time');
    assert.equal(repeatedRotation.board[24].dir, 0, 'rotation should not switch to a second piece during the same turn');

    await page.goto(`http://127.0.0.1:${server.address().port}/goldshunt.html?test=1`);
    await page.evaluate(() => window.__goldshuntTest.setPosition([{x:2,y:2,type:'E',dir:0}],'E'));
    await page.locator('#board .cell').nth(12).tap();
    assert.ok((await page.locator('#board .cell').nth(7).getAttribute('class')).includes('target-move'), 'legal adjacent empty squares should be highlighted');
    assert.ok((await page.locator('#board .cell').nth(13).getAttribute('class')).includes('target-move'), 'all legal adjacent empty squares should be highlighted');
    await page.locator('#board .cell').nth(13).tap();
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).board[13].type, 'E', 'tapping a highlighted destination should move the selected piece');
    await page.locator('#undo').tap();
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).board[12].type, 'E', 'undo should restore the pre-action position');
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).board[13], null, 'undo should remove the uncommitted destination placement');
    await page.goto(`http://127.0.0.1:${server.address().port}/goldshunt.html?test=1`);
    assert.ok((await page.locator('#board .cell').nth(0).getAttribute('class')).includes('target-deploy'), 'available edge deployment squares should be highlighted before selecting reserve');
    await page.locator('#board .cell').nth(0).tap();
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).board[0].type, 'E', 'an empty edge square should deploy directly from reserve');
    assert.equal(await page.locator('#undo').isDisabled(), false, 'undo should be available after deployment');
    await page.locator('#undo').tap();
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).board[0], null, 'undo should return an uncommitted deployment to reserve');

    await page.goto(`http://127.0.0.1:${server.address().port}/goldshunt.html?test=1`);
    await page.locator('#manual-controls summary').tap();
    await page.locator('#selectDwarf').tap();
    await page.locator('#rotateRight').tap();
    await page.locator('#board .cell').nth(0).tap();
    assert.match(await page.locator('#board .cell').nth(0).getAttribute('aria-label'), /Dwarf facing right/);
    await page.locator('#board .cell').nth(0).tap();
    await page.locator('#board .cell').nth(0).tap();
    await page.locator('#board .cell').nth(0).tap();
    assert.match(await page.locator('#board .cell').nth(0).getAttribute('aria-label'), /Dwarf facing left/, 'after selecting a deployed piece, repeated taps should rotate it clockwise');
    assert.match(await page.locator('#turnLabel').textContent(), /Dwarves' turn/, 'the turn should remain with Dwarves until ended');
    await page.locator('#endTurn').tap();
    assert.match(await page.locator('#turnLabel').textContent(), /Cowboys' turn/, 'ending the turn should pass play to Cowboys');

    await page.goto(`http://127.0.0.1:${server.address().port}/goldshunt.html?test=1`);
    await page.evaluate(() => window.__goldshuntTest.setPosition([{x:1,y:1,type:'E',dir:1}],'E'));
    await page.evaluate(() => window.__goldshuntTest.select(6));
    await page.locator('#manual-controls summary').tap();
    await page.locator('.direction-pad [data-dir="2"]').tap();
    await page.locator('#board .cell').nth(7).tap();
    let oneActionState = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(oneActionState.board[7].type, 'E', 'a team member should move one orthogonal square');
    assert.equal(oneActionState.board[7].dir, 2, 'the same move may also change the team member facing');
    assert.equal(oneActionState.turnChanged, true, 'the combined move and turn should count as one action');
    await page.locator('#board .cell').nth(7).tap(); // First tap reselects the moved piece.
    await page.locator('#board .cell').nth(7).tap(); // Second tap rotates it clockwise.
    oneActionState = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(oneActionState.board[7].dir, 3, 'the moved piece should remain selectable and rotatable before End Turn');
    await page.locator('#board .cell').nth(8).tap();
    oneActionState = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(oneActionState.board[8], null, 'a second move must not be allowed in the same turn');
    assert.equal(await page.locator('#selectDwarf').isDisabled(), true, 'reserve actions must be disabled after the turn action is used');
    await page.locator('#endTurn').tap();
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).turn, 'R', 'the turn should pass after the single action is ended');

    await page.evaluate(() => window.__goldshuntTest.setPosition([
      {x:0,y:2,type:'E',dir:1},{x:1,y:2,type:'R',dir:3},{x:2,y:2,type:'rock'}
    ],'E'));
    await page.evaluate(() => window.__goldshuntTest.select(10));
    if (!await page.locator('#manual-controls').evaluate(el => el.open)) await page.locator('#manual-controls summary').tap();
    await page.locator('.direction-pad [data-dir="0"]').tap();
    await page.locator('#board .cell').nth(11).tap();
    oneActionState = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(oneActionState.board[10].dir, 1, 'a pushing animal must keep its existing facing');
    assert.equal(oneActionState.board[11].type, 'R', 'changing facing and pushing cannot be combined into one action');
    assert.equal(oneActionState.board[12].type, 'rock', 'a push must not proceed when the pusher attempts to turn');

    await page.evaluate(() => window.__goldshuntTest.setPosition([{x:1,y:1,type:'E',dir:0}],'E'));
    await page.locator('#board .cell').nth(6).tap();
    assert.equal((await page.evaluate(() => window.__goldshuntTest.getState())).board[6].dir, 0, 'first tap selects the piece before a turn-in-place action');
    await page.locator('#board .cell').nth(6).tap();
    oneActionState = await page.evaluate(() => window.__goldshuntTest.getState());
    assert.equal(oneActionState.board[6].dir, 1, 'second tap turns a team member in place as a complete action');
    assert.equal(oneActionState.turnChanged, true, 'a turn-in-place should use the turn action');
    await page.locator('#endTurn').tap();

    await page.goto(`http://127.0.0.1:${server.address().port}/hive.html`);
    assert.equal(await page.locator('#board .hex').count(), 1, 'Hive should render its first legal hex');
    const firstHexBox = await page.locator('#board .hex').first().boundingBox();
    const boardViewport = await page.locator('.board-shell').boundingBox();
    assert.ok(firstHexBox.x + firstHexBox.width / 2 >= boardViewport.x + boardViewport.width / 2 - 3 && firstHexBox.x + firstHexBox.width / 2 <= boardViewport.x + boardViewport.width / 2 + 3, 'the opening Hive hex should be horizontally centred in the phone viewport');
    assert.ok(firstHexBox.y + firstHexBox.height / 2 >= boardViewport.y + boardViewport.height / 2 - 3 && firstHexBox.y + firstHexBox.height / 2 <= boardViewport.y + boardViewport.height / 2 + 3, 'the opening Hive hex should be vertically centred in the board viewport');
    await page.locator('#whiteReserve button[title="Soldier Ant"]').first().tap();
    await page.locator('#board .hex.legal').first().tap();
    assert.match(await page.locator('#turn').textContent(), /Black's turn/, 'White should be able to open with a non-Queen piece');
    await page.locator('#blackReserve button[title="Soldier Ant"]').first().tap();
    assert.equal(await page.locator('#board .hex.legal').count(), 6, 'Black should be able to place adjacent to White');
    await page.locator('#board .hex.legal').first().tap();
    assert.match(await page.locator('#turn').textContent(), /White's turn/, 'turns should alternate');

    // Focused Hive edge-case checks against controlled board positions.
    await page.goto(`http://127.0.0.1:${server.address().port}/hive.html?test=1`);
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',ply:0,cells:{}}));
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('Q')),false, 'the Queen cannot be placed on the first turn');
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('A')),true, 'a non-Queen piece may be placed first');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',ply:0,cells:{
      '0,0':[{type:'A',side:'W'}],'-1,0':[{type:'Q',side:'B'}]
    }}));
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('Q')),false, 'the Queen cannot be placed on the first turn even when another piece is already on the board');
    await page.evaluate(() => window.__hiveTest.setState({turn:'B',ply:1,cells:{'0,0':[{type:'A',side:'W'}]}}));
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('Q')),false, 'the second player cannot place the Queen on their first turn');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',ply:2,cells:{'0,0':[{type:'A',side:'W'}],'1,0':[{type:'A',side:'B'}]}}));
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('Q')),true, 'the Queen becomes available on the second turn');
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('A')),true, 'other pieces remain available on the second turn');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',ply:4,cells:{'0,0':[{type:'A',side:'W'}],'1,0':[{type:'A',side:'B'}]}}));
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('Q')),true, 'the Queen remains available on the third turn');
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('A')),true, 'other pieces remain available on the third turn');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'Q',side:'W'},{type:'B',side:'W'}],
      '1,0':[{type:'Q',side:'B'}],
      '-1,0':[{type:'A',side:'W'}]
    }}));
    assert.ok((await page.evaluate(() => window.__hiveTest.movesFor('0,0'))).length>0, 'a Beetle on top of a stack must be able to move');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'Q',side:'W'},{type:'M',side:'W'}],
      '1,0':[{type:'Q',side:'B'}],
      '-1,0':[{type:'A',side:'W'}]
    }}));
    assert.ok((await page.evaluate(() => window.__hiveTest.movesFor('0,0'))).length>0, 'a Mosquito on top of a stack must move as a Beetle');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',lastMoved:'0,0',cells:{
      '0,0':[{type:'Q',side:'W'},{type:'B',side:'W'}],
      '1,0':[{type:'Q',side:'B'}],
      '-1,0':[{type:'A',side:'W'}]
    }}));
    assert.equal((await page.evaluate(() => window.__hiveTest.movesFor('0,0'))).length,0, 'a piece moved on the previous turn must rest for this turn');

    // The Ladybug must retain its actual height when it descends from a tall stack.
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'L',side:'W'}],
      '1,0':[{type:'Q',side:'W'},{type:'B',side:'B'}],
      '2,0':[{type:'A',side:'B'},{type:'B',side:'W'}],
      '2,1':[{type:'S',side:'B'},{type:'B',side:'W'}],
      '3,-1':[{type:'G',side:'B'},{type:'B',side:'W'}]
    }}));
    assert.ok((await page.evaluate(() => window.__hiveTest.movesFor('0,0'))).includes('3,0'), 'a Ladybug on a two-high stack must be able to descend through a gate at height two');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'A',side:'W'},{type:'B',side:'B'}],
      '1,0':[{type:'Q',side:'B'}]
    }}));
    assert.equal((await page.evaluate(() => window.__hiveTest.placeTargets())).length,0, 'a player whose only pieces are covered cannot use the first-placement exception again');
    // Sliding clearance is measured at the moving insect's actual level.
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'A',side:'W'}],'0,1':[{type:'Q',side:'B'}],'1,-1':[{type:'S',side:'W'}]
    }}));
    assert.equal(await page.evaluate(() => window.__hiveTest.canSlide('0,0','1,0',0)),false, 'a ground-level insect cannot squeeze between two raised stacks');
    assert.equal(await page.evaluate(() => window.__hiveTest.canSlide('0,0','1,0',1)),true, 'a Beetle at stack level one can slide through a gate at that same height');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'A',side:'W'}],'1,0':[{type:'Q',side:'B'},{type:'B',side:'B'}],
      '0,1':[{type:'Q',side:'B'},{type:'B',side:'B'}],'1,-1':[{type:'S',side:'W'},{type:'B',side:'W'}]
    }}));
    assert.equal(await page.evaluate(() => window.__hiveTest.canSlide('0,0','1,0',0)),true, 'a Beetle may climb onto a two-high stack through a gate at its destination level');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'P',side:'W'}],
      '1,0':[{type:'A',side:'B'}]
    }}));
    await page.evaluate(() => window.__hiveTest.select('0,0'));
    assert.equal(await page.locator('#special').isDisabled(),true, 'the Pillbug special ability is unavailable before its owner places their Queen');
    await page.evaluate(() => window.__hiveTest.useLift());
    assert.equal(await page.evaluate(() => window.__hiveTest.getMode()),'normal', 'the Pillbug cannot lift a piece before its owner places their Queen');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'P',side:'W'}],
      '1,0':[{type:'A',side:'B'}],
      '-1,0':[{type:'Q',side:'W'}]
    }}));
    await page.evaluate(() => window.__hiveTest.select('0,0'));
    assert.equal(await page.locator('#special').isDisabled(),false, 'a Pillbug with its Queen placed can use a legal lift');
    await page.evaluate(() => window.__hiveTest.useLift());
    assert.equal(await page.evaluate(() => window.__hiveTest.getMode()),'lift-piece', 'the legal Pillbug lift should enter piece-selection mode');
    assert.ok((await page.evaluate(() => window.__hiveTest.liftTargets('0,0'))).length>0, 'a Pillbug should be able to lift an adjacent unstacked piece');
    assert.equal(await page.evaluate(() => window.__hiveTest.hasLiftAction()),true, 'a legal Pillbug lift counts as an available action and must prevent a forced pass');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'P',side:'W'}],
      '1,0':[{type:'A',side:'B'},{type:'B',side:'B'}]
    }}));
    assert.equal((await page.evaluate(() => window.__hiveTest.liftTargets('0,0'))).length,0, 'a Pillbug must not lift a piece from a stack');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',lastMoved:'1,0',cells:{
      '0,0':[{type:'P',side:'W'}],
      '1,0':[{type:'A',side:'B'}]
    }}));
    assert.equal((await page.evaluate(() => window.__hiveTest.liftTargets('0,0'))).length,0, 'a Pillbug must not lift the piece moved on the previous turn');

    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'P',side:'W'}],
      '1,0':[{type:'A',side:'B'}],
      '2,0':[{type:'Q',side:'B'}]
    }}));
    assert.equal((await page.evaluate(() => window.__hiveTest.liftTargets('0,0'))).length,0, 'a Pillbug must not lift an articulation piece that would split the Hive');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',lastMoved:'1,0',cells:{
      '0,0':[{type:'M',side:'W'}],
      '1,0':[{type:'P',side:'B'}],
      '-1,0':[{type:'A',side:'W'}],
      '2,0':[{type:'Q',side:'W'}]
    }}));
    assert.ok((await page.evaluate(() => window.__hiveTest.liftTargets('0,0'))).length>0, 'a Mosquito may copy a resting adjacent Pillbug power');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'M',side:'W'}],'-1,0':[{type:'A',side:'B'}]
    }}));
    assert.equal((await page.evaluate(() => window.__hiveTest.liftTargets('0,0'))).length,0, 'a Mosquito cannot use the Pillbug power unless it touches an uncovered Pillbug');
    assert.equal((await page.evaluate(() => window.__hiveTest.liftTargets('1,0'))).length,0, 'a Pillbug that moved on the previous turn cannot use its own power');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',cells:{
      '0,0':[{type:'Q',side:'W'},{type:'M',side:'W'}],
      '1,0':[{type:'P',side:'B'}],
      '-1,0':[{type:'A',side:'W'}]
    }}));
    assert.equal((await page.evaluate(() => window.__hiveTest.liftTargets('0,0'))).length,0, 'a Mosquito on top of the Hive acts as a Beetle, not a Pillbug');

    await page.evaluate(() => window.__hiveTest.setState({turn:'W',ply:6,cells:{
      '0,0':[{type:'B',side:'W'}],
      '1,0':[{type:'A',side:'W'}],
      '0,1':[{type:'G',side:'W'}]
    }}));
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('A')),false, 'the Queen must be placed by the fourth turn, not merely the fourth placement');
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('Q')),true, 'the Queen must remain placeable on the fourth turn');
    assert.equal(await page.evaluate(() => window.__hiveTest.canPlace('B')),false, 'the Queen must be the only placement choice on the fourth turn');
    await page.evaluate(() => window.__hiveTest.setState({turn:'W',ply:2,cells:{'0,0':[{type:'A',side:'W'}],'1,0':[{type:'A',side:'B'}],'2,0':[{type:'Q',side:'B'}]}}));
    assert.equal((await page.evaluate(() => window.__hiveTest.movesFor('0,0'))).length,0, 'the opponent placing their Queen must not unlock movement before this player places their own Queen');
    assert.equal(await page.evaluate(() => window.__hiveTest.hasAction()),true, 'the player can still place their own Queen while movement remains locked');

    assert.deepEqual(pageErrors, [], 'the pages should not throw JavaScript errors');
    await context.close();
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});


test('Snaky Dragons and Letter Magnets expose independent SEO metadata and sitemap entries', async () => {
 const snake=fs.readFileSync(path.join(__dirname,'..','snake-coins.html'),'utf8'),letters=fs.readFileSync(path.join(__dirname,'..','letter-magnets.html'),'utf8'),map=fs.readFileSync(path.join(__dirname,'..','sitemap.xml'),'utf8');
 for(const [page,url] of [[snake,'snake-coins.html'],[letters,'letter-magnets.html']]){assert.ok(page.includes('rel="canonical" href="https://scorchingowl.github.io/GameArcade/'+url+'"'));assert.ok(page.includes('property="og:title"'));assert.ok(page.includes('name="twitter:card"'));assert.ok(page.includes('application/ld+json'));assert.ok(page.includes('name="description"'));assert.ok(page.includes('src="analytics-consent.js"'),'each indexable casual game must include the shared privacy choices');}
 assert.ok(map.includes('/snake-coins.html'));assert.ok(map.includes('/letter-magnets.html'));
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
    await context.addInitScript(() => { localStorage.setItem('scorchedowl-privacy-intro-v1', 'complete'); localStorage.setItem('scorchedowl-analytics-consent', 'rejected'); });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.route('**/supabase-js@2', route => route.abort());
    await page.goto(process.env.GAMEARCADE_URL + '?live-check=' + Date.now(), { waitUntil: 'networkidle' });

    assert.equal(await page.title(), 'ScorchedOwl Games | Free Online Multiplayer Games', 'home page should use the SEO title');
    const consentBanner = page.locator('.owl-cookie-banner');
    await consentBanner.waitFor({ state: 'visible' });
    assert.match(await consentBanner.innerText(), /^Optional analytics\s+Accept\s+Reject$/, 'consent prompt should show a compact label and two choices');
    assert.equal(await consentBanner.locator('p').count(), 0, 'consent prompt should not include explanatory or promotional copy');
    assert.ok(await consentBanner.evaluate(el => el.getBoundingClientRect().width <= 260), 'mobile consent prompt should be a compact notification, not a wide panel');
    assert.ok(await consentBanner.locator('.owl-cookie-actions').evaluate(el => getComputedStyle(el).display === 'inline-flex'), 'consent choices should sit beside the label rather than in a full-width button row');
    await consentBanner.getByRole('button', { name: 'Reject', exact: true }).click();
    assert.equal(await page.evaluate(() => localStorage.getItem('scorchedowl-analytics-consent')), 'rejected', 'analytics should remain disabled when rejected');
    assert.equal(await page.evaluate(() => Boolean(window.__scorchedOwlAnalyticsStarted)), false, 'rejecting analytics must not initialise GA4');
    assert.match(await page.locator('header.top .brand').textContent(), /SCORCHED OWL/, 'the navigation bar should display the Scorched Owl brand');
    assert.equal(await page.locator('.landing-title').count(), 0, 'the redundant large homepage title should stay removed');
    assert.equal(await page.locator('#game-wheel a').count(), 3, 'the rotating wheel should contain one slice for each available game');
    assert.equal(await page.locator('#game-wheel .wheel-icon-pong').count(), 1, 'Pong should have its own animated bat mark');
    assert.equal(await page.locator('#game-wheel .wheel-icon-goldshunt').count(), 1, 'GoldShunt should have its own animated stone mark');
    assert.equal(await page.locator('#game-wheel .wheel-icon-hexwild').count(), 1, 'Hexwild should have its own animated insect mark');
    const wheelMotion = await page.locator('#game-wheel').evaluate(el => ({
      logos: [...el.querySelectorAll('.wheel-game-icon')].map(node => getComputedStyle(node).animationName),
      dwarf: getComputedStyle(el.querySelector('.wheel-dwarf')).animationName,
      rock: getComputedStyle(el.querySelector('.wheel-gold-nuggets')).animationName,
      insectLegs: [...el.querySelectorAll('.wheel-insect-leg')].map(node => ({name:getComputedStyle(node).animationName,origin:getComputedStyle(node).transformOrigin,side:node.classList.contains('wheel-insect-leg-left')?'left':'right',path:node.querySelector('path')?.getAttribute('d')})),
      pongBalls: el.querySelectorAll('.wheel-icon-pong circle').length,
      pongMovingBalls: el.querySelectorAll('.wheel-icon-pong .wheel-pong-ball').length,
      miningHelmet: el.querySelectorAll('.wheel-mining-helmet path').length,
      dwarfBeard: [...el.querySelectorAll('.wheel-dwarf-beard')].map(node => node.getAttribute('d')),
      cowboyHat: el.querySelectorAll('.wheel-cowboy-hat path').length,
      cowboyHead: [...el.querySelectorAll('.wheel-cowboy-head')].map(node => ({rx:node.getAttribute('rx'),ry:node.getAttribute('ry')})),
      cowboyNeckerchief: el.querySelectorAll('.wheel-cowboy-neckerchief').length
    }));
    assert.deepEqual(wheelMotion.logos, ['owl-pong-bat', 'none', 'owl-insect-bob'], 'Pong and Hexwild animate at logo level while GoldShunt animates its pushing parts');
    assert.equal(wheelMotion.dwarf, 'owl-dwarf-work', 'GoldShunt should animate the dwarf working');
    assert.equal(wheelMotion.rock, 'owl-gold-glint', 'GoldShunt should animate the rock being nudged');
    assert.equal(await page.locator('#game-wheel .wheel-cowboy').count(), 1, 'GoldShunt should show a distinct cowboy opponent');
    assert.equal(await page.locator('#game-wheel .wheel-dwarf').count(), 1, 'GoldShunt should show a distinct dwarf opponent');
    assert.ok(wheelMotion.miningHelmet >= 2, 'the dwarf should be identified by a prominent mining helmet');
    assert.equal(wheelMotion.dwarfBeard.length, 1, 'the dwarf should have a clear beard below the helmet');
    assert.match(wheelMotion.dwarfBeard[0], /M -53 11.*-15 11/, 'the dwarf beard should be broad and prominent');
    assert.ok(wheelMotion.cowboyHat >= 2, 'the cowboy should be identified by a broad cowboy hat');
    assert.equal(wheelMotion.cowboyHead.length, 1, 'the cowboy should have a normal-sized head visible below the hat');
    assert.deepEqual(wheelMotion.cowboyHead[0], {rx:'15',ry:'14'}, 'the cowboy head should be clearly visible beneath the broad hat');
    assert.ok(wheelMotion.cowboyNeckerchief >= 1, 'the cowboy should have a distinctive red neckerchief');
    assert.equal(await page.locator('#game-wheel text').filter({ hasText: 'DWARVES  VS  COWBOYS' }).count(), 0, 'GoldShunt wheel art should not add text to the cowboy illustration');
    assert.equal(wheelMotion.insectLegs.length, 6, 'Hexwild should animate six separate legs');
    assert.ok(wheelMotion.insectLegs.every(leg => leg.name === 'owl-insect-step' || leg.name === 'owl-insect-step-reverse'), 'all Hexwild legs should move in alternating directions');
    assert.ok(wheelMotion.insectLegs.every(leg => leg.path?.startsWith('M 0 0 ')), 'published insect leg paths should start at their body pivots');
    assert.ok(wheelMotion.insectLegs.filter(leg => leg.side === 'left').every(leg => Number.parseFloat(leg.origin) > 0), 'published left legs should rotate from the body-side end of each path');
    assert.ok(wheelMotion.insectLegs.filter(leg => leg.side === 'right').every(leg => Number.parseFloat(leg.origin) === 0), 'published right legs should rotate from the body-side end of each path');
    assert.equal(wheelMotion.pongBalls, 1, 'published Pong logo should not contain a second static ball');
    assert.equal(wheelMotion.pongMovingBalls, 1, 'published Pong logo should show exactly one animated ball');
    await page.locator('#game-wheel a[aria-label="Play Pong"]').evaluate(el => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })));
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

    await page.goto(process.env.GAMEARCADE_URL + '?goldshunt-check=' + Date.now(), { waitUntil: 'networkidle' });
    const playGoldShuntLink = page.locator('#game-wheel a[aria-label="Play GoldShunt"]');
    assert.equal(await playGoldShuntLink.getAttribute('href'), 'goldshunt.html', 'the GoldShunt wheel slice should link to its game page');
    await playGoldShuntLink.evaluate(el => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })));
    await page.waitForURL('**/goldshunt.html');
    assert.equal(await page.locator('#board .cell').count(), 25, 'published GoldShunt should show a 5x5 board');
    assert.equal(await page.locator('#board .rock').count(), 3, 'published GoldShunt should show three starting gold nuggets');
    assert.equal(await page.locator('#board .gold-nugget').count(), 3, 'published GoldShunt should render three visible nugget shapes');
    await page.locator('#manual-controls summary').tap();
    await page.locator('#selectDwarf').tap();
    await page.locator('#rotateRight').tap();
    await page.locator('#board .cell').nth(0).tap();
    assert.match(await page.locator('#board .cell').nth(0).getAttribute('aria-label'), /Dwarf facing right/);
    assert.match(await page.locator('#turnLabel').textContent(), /Dwarves' turn/);
    await page.locator('#endTurn').tap();
    assert.match(await page.locator('#turnLabel').textContent(), /Cowboys' turn/, 'published GoldShunt should pass play after End Turn');
    await page.goto(process.env.GAMEARCADE_URL + '?hive-check=' + Date.now(), { waitUntil: 'networkidle' });
    const playHexwildLink = page.locator('#game-wheel a[aria-label="Play Hexwild"]');
    assert.equal(await playHexwildLink.getAttribute('href'), 'hive.html', 'the Hexwild wheel slice should link to its game page');
    await playHexwildLink.evaluate(el => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })));
    await page.waitForURL('**/hive.html');
    await page.locator('#whiteReserve button[title="Soldier Ant"]').first().tap();
    await page.locator('#board .hex.legal').first().tap();
    assert.match(await page.locator('#turn').textContent(), /Black's turn/, 'published Hive should accept a non-Queen opening move');
    assert.deepEqual(pageErrors, [], 'published page should not throw JavaScript errors');
    await context.close();
  } finally {
    if (browser) await browser.close();
  }
});


test('GoldShunt online room synchronises alternating turns between two players', async () => {
  const pages = { '/': fs.readFileSync(path.join(__dirname, '..', 'index.html')), '/index.html': fs.readFileSync(path.join(__dirname, '..', 'index.html')), '/goldshunt.html': fs.readFileSync(path.join(__dirname, '..', 'goldshunt.html')), '/room-ui.js': fs.readFileSync(path.join(__dirname, '..', 'room-ui.js')), '/site-nav.js': fs.readFileSync(path.join(__dirname, '..', 'site-nav.js')), '/adsense.js': fs.readFileSync(path.join(__dirname, '..', 'adsense.js')), '/analytics-consent.js': fs.readFileSync(path.join(__dirname, '..', 'analytics-consent.js')) };
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    res.writeHead(200, { 'content-type': pathname.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8' });
    res.end(pages[pathname] || pages['/']);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await context.addInitScript(() => { localStorage.setItem('scorchedowl-privacy-intro-v1', 'complete'); localStorage.setItem('scorchedowl-analytics-consent', 'rejected'); });
    const installMock = () => {
      class FakeChannel {
        constructor(name) {
          this.name = name; this.handlers = []; this.presence = {};
          this.key = Math.random().toString(36).slice(2);
          this.bc = new BroadcastChannel('mock-' + name);
          this.bc.onmessage = event => this.receive(event.data);
        }
        on(type, filter, callback) { this.handlers.push({ type, event: filter.event, callback }); return this; }
        emitPresence() { this.handlers.filter(h => h.type === 'presence').forEach(h => h.callback()); }
        receive(message) {
          if (message.kind === 'presence') { this.presence[message.key] = [message.data]; this.emitPresence(); }
          else if (message.kind === 'broadcast') this.handlers.filter(h => h.type === 'broadcast' && h.event === message.event).forEach(h => h.callback({ payload: message.payload }));
        }
        subscribe(callback) { setTimeout(() => callback('SUBSCRIBED'), 10); return this; }
        async track(data) { this.presence[this.key] = [data]; this.bc.postMessage({ kind: 'presence', key: this.key, data }); this.emitPresence(); return 'ok'; }
        presenceState() { return this.presence; }
        send(message) { this.bc.postMessage({ kind: 'broadcast', event: message.event, payload: message.payload }); return Promise.resolve('ok'); }
      }
      window.supabase = { createClient: () => ({ channel: name => new FakeChannel(name), removeChannel: async channel => channel.bc.close() }) };
    };
    const host = await context.newPage();
    const guest = await context.newPage();
    const errors = [];
    host.on('pageerror', e => errors.push(e.message));
    guest.on('pageerror', e => errors.push(e.message));
    const base = 'http://127.0.0.1:' + server.address().port;
    await host.goto(base + '/goldshunt.html?test=1');
    await host.evaluate(installMock);
    await host.locator('details.room-ui summary').tap();
    await host.locator('#roomCreate').tap();
    await host.waitForFunction(() => document.querySelector('#roomCode').textContent !== '------', undefined, { timeout: 3000 });
    const code = await host.locator('#roomCode').textContent();
    await guest.goto(base + '/goldshunt.html?test=1');
    await guest.evaluate(installMock);
    await guest.locator('details.room-ui summary').tap();
    await guest.locator('#roomInput').fill(code);
    await guest.locator('#roomJoin').tap();

    await host.waitForFunction(() => document.querySelector('#roomStatus').textContent.toLowerCase().includes('friend is connected'));
    await guest.waitForFunction(() => document.querySelector('#turnLabel').textContent.includes('Dwarves'));
    await host.locator('#manual-controls summary').tap();
    await guest.locator('#manual-controls summary').tap();
    await host.locator('#selectDwarf').tap();
    await host.locator('#board .cell').nth(0).tap();
    await host.waitForFunction(() => document.querySelector('#turnLabel').textContent.includes('Dwarves'));
    await host.locator('#endTurn').tap();
    await guest.waitForFunction(() => document.querySelector('#turnLabel').textContent.includes('Cowboys'));
    await guest.locator('#selectCowboy').tap();
    await guest.locator('#board .cell').nth(4).tap();
    await guest.locator('#endTurn').tap();
    await host.waitForFunction(() => document.querySelector('#turnLabel').textContent.includes('Dwarves'));
    assert.deepEqual(errors, [], 'both online game pages should remain error-free');
    await context.close();
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});

test('Letter Magnets mobile page exposes room choices and supports a draggable shared-board letter', async () => {
  const pages = { '/': fs.readFileSync(path.join(__dirname, '..', 'index.html')), '/letter-magnets.html': fs.readFileSync(path.join(__dirname, '..', 'letter-magnets.html')), '/letter-magnets.js': fs.readFileSync(path.join(__dirname, '..', 'letter-magnets.js')), '/site-nav.js': fs.readFileSync(path.join(__dirname, '..', 'site-nav.js')), '/adsense.js': fs.readFileSync(path.join(__dirname, '..', 'adsense.js')), '/analytics-consent.js': fs.readFileSync(path.join(__dirname, '..', 'analytics-consent.js')), '/supabase.js': "window.supabase={createClient:()=>({channel:()=>{const callbacks=[];return {on:(event,filter,cb)=>{if(event==='presence'&&filter?.event==='sync')callbacks.push(cb);return this;},subscribe:cb=>{setTimeout(()=>{cb('SUBSCRIBED');callbacks.forEach(fn=>fn());},0);return this;},presenceState:()=>({}),track:()=>Promise.resolve(),send:()=>Promise.resolve(),unsubscribe:()=>Promise.resolve()};},removeChannel:()=>Promise.resolve()})};" };
  const server = http.createServer((req, res) => { const pathname = new URL(req.url, 'http://localhost').pathname; res.writeHead(200, { 'content-type': pathname.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8' }); res.end(pages[pathname] || pages['/']); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await context.addInitScript(() => { localStorage.setItem('scorchedowl-privacy-intro-v1', 'complete'); localStorage.setItem('scorchedowl-analytics-consent', 'rejected'); });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:' + server.address().port + '/letter-magnets.html');
    assert.equal(await page.locator('#createPrivate').isVisible(), true);
    assert.equal(await page.locator('#hostPublic').isVisible(), true);
    assert.equal(await page.locator('#joinRandom').isVisible(), true);
    assert.equal(await page.locator('#joinGame').isVisible(), true);
    assert.equal(await page.locator('#joinPrivate').isVisible(), true);
    assert.equal(await page.locator('#tray button').count(), 26);
    const dropOut = await page.evaluate(() => { const a=window.__lettersTest; a.setHostMode(); a.addApproved('departed-player'); const afterLeave=a.reconcilePresence([a.clientId]); a.addApproved('new-player'); const afterJoin=a.reconcilePresence([a.clientId,'new-player']); return {afterLeave,afterJoin,clientId:a.clientId}; });
    assert.deepEqual(dropOut.afterLeave, [dropOut.clientId], 'a departed player must release their room place');
    assert.equal(dropOut.afterJoin.includes('new-player'), true, 'a new player should be admitted after a place is freed');
    await page.locator('#tray button[aria-label="Add letter A"]').tap();
    assert.equal(await page.locator('#board .magnet').count(), 1);
    assert.equal(await page.locator('#board .magnet > span:not(.remove)').textContent(), 'A');
    assert.equal(await page.locator('#arcade-main-nav .arcade-nav-group').count(), 2);
    assert.equal(await page.locator('#arcade-main-nav .arcade-nav-group').nth(0).locator('a').count(), 3);
    assert.equal(await page.locator('#arcade-main-nav .arcade-nav-group').nth(1).locator('a').count(), 2);
    assert.deepEqual(errors, []);
    await context.close();
  } finally { if (browser) await browser.close(); await new Promise(resolve => server.close(resolve)); }
});

test('Snaky Dragons mobile page exposes room choices, live leaderboard and respawn rules', async () => {
 const pages={'/':fs.readFileSync(path.join(__dirname,'..','index.html')),'/snake-coins.html':fs.readFileSync(path.join(__dirname,'..','snake-coins.html')),'/snake-coins.js':fs.readFileSync(path.join(__dirname,'..','snake-coins.js')),'/site-nav.js':fs.readFileSync(path.join(__dirname,'..','site-nav.js')),'/adsense.js':fs.readFileSync(path.join(__dirname,'..','adsense.js')),'/analytics-consent.js':fs.readFileSync(path.join(__dirname,'..','analytics-consent.js')),'/supabase.js':"window.supabase={createClient:()=>({channel:()=>{const callbacks=[];return {on:(event,filter,cb)=>{if(event==='presence'&&filter?.event==='sync')callbacks.push(cb);return this;},subscribe:cb=>{setTimeout(()=>{cb('SUBSCRIBED');callbacks.forEach(fn=>fn());},0);return this;},presenceState:()=>({}),track:()=>Promise.resolve(),send:()=>Promise.resolve(),unsubscribe:()=>Promise.resolve()};},removeChannel:()=>Promise.resolve()})};"};
 const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;res.writeHead(200,{'content-type':p.endsWith('.js')?'application/javascript; charset=utf-8':'text/html; charset=utf-8'});res.end(pages[p]||pages['/']);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{browser=await chromium.launch({headless:true});const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await context.addInitScript(()=>{localStorage.setItem('scorchedowl-privacy-intro-v1','complete');localStorage.setItem('scorchedowl-analytics-consent','rejected');});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/snake-coins.html');
 assert.match(await page.title(),/Snaky Dragons/);assert.equal(await page.locator('h1').textContent(),'Snaky Dragons');
 for(const id of ['createPrivate','hostPublic','joinRandom','joinGame','joinPrivate','arena','leaderboard'])assert.equal(await page.locator('#'+id).isVisible(),true);
 assert.equal(await page.locator('#arcade-main-nav .arcade-nav-group').nth(1).locator('a').count(),2);
 const result=await page.evaluate(()=>{const a=window.__snakeTest,now=Date.now();a.setState({players:[{id:'a',name:'A',body:[{x:5,y:5}],dir:'right',nextDir:'right',score:4,high:7,growth:0,alive:true,respawnAt:0},{id:'b',name:'B',body:[{x:9,y:9}],dir:'right',nextDir:'right',score:8,high:8,growth:0,alive:true,respawnAt:0}],coins:[]});const order=a.ordered().map(p=>p.id),p=a.getState().players[0];a.die(p,now);return {order,score:p.score,high:p.high,alive:p.alive,delay:p.respawnAt-now,limits:a.constants};});
 assert.deepEqual(result.order,['b','a']);assert.equal(result.score,0);assert.equal(result.high,7);assert.equal(result.alive,false);assert.equal(result.delay,5000);assert.equal(result.limits.MAX_GROWTH,3);assert.equal(await page.evaluate(()=>typeof window.__snakeTest.drawDragon),'function');assert.equal(await page.evaluate(()=>typeof window.__snakeTest.drawTreasureChest),'function');
 const reconnect=await page.evaluate(()=>{const a=window.__snakeTest;a.setState({players:[{id:'returning',name:'Returning',body:[],dir:'right',nextDir:'right',score:6,high:9,growth:0,alive:false,respawnAt:0,online:false,color:'#ff684d'}],coins:[],powerups:[],mines:[]});a.reconcilePlayers(new Set());const dropped=a.getState().players[0];a.reconcilePlayers(new Set(['returning']));const returned=a.getState().players[0];return {droppedOnline:dropped.online,returnedOnline:returned.online,returnedAlive:returned.alive,hasBody:returned.body.length>0,score:returned.score,high:returned.high};});
 assert.deepEqual(reconnect,{droppedOnline:false,returnedOnline:true,returnedAlive:true,hasBody:true,score:6,high:9},'a returning player should reclaim their place without resetting the room or session score');
 const colourCheck=await page.evaluate(()=>{const a=window.__snakeTest;a.setState({players:[],coins:[],powerups:[],mines:[]});for(let i=0;i<10;i++)a.addPlayer('colour-'+i,'Player '+i);const first=a.getState().players.map(p=>p.color),state=a.getState();state.players[0].online=false;a.setState(state);a.addPlayer('replacement','Replacement');const active=a.getState().players.filter(p=>p.online).map(p=>p.color);return {first,active};});
 assert.equal(new Set(colourCheck.first).size,10,'all ten simultaneous players should receive different colours');assert.equal(new Set(colourCheck.active).size,10,'new player should not reuse an online colour');
 const mechanics=await page.evaluate(()=>{const a=window.__snakeTest,now=Date.now(),base={id:'self',name:'Self',body:[{x:5,y:5},{x:5,y:6},{x:4,y:6},{x:4,y:5}],dir:'right',nextDir:'down',score:2,high:2,growth:0,alive:true,respawnAt:0,color:'#ff684d',online:true};a.setState({players:[base],coins:[],powerups:[],mines:[]});a.setHostMode();a.tick(now);const selfDied=!a.getState().players[0].alive,deathFx=a.getState().deathEffects.length>0;const runner={...base,id:'runner',body:[{x:5,y:5},{x:4,y:5},{x:3,y:5}],dir:'right',nextDir:'right',alive:true,mineCharges:1};a.setState({players:[runner],coins:[],powerups:[],mines:[]});a.tick(now+200);const mineDropped=a.getState().mines.some(m=>m.x===3&&m.y===5),mineDropCount=a.getState().mines.length,mineChargeUsed=a.getState().players[0].mineCharges;const victim={...runner,id:'victim',body:[{x:5,y:5},{x:4,y:5},{x:3,y:5}],mineCharges:0};a.setState({players:[victim],coins:[],powerups:[],mines:[{x:6,y:5,expiresAt:now+10000}]});a.tick(now+400);const mineKills=a.getState().players[0].alive===false;const scorer={...runner,id:'scorer',body:[{x:5,y:5},{x:4,y:5},{x:3,y:5}],score:0,high:0,mineCharges:0};a.setState({players:[scorer],coins:[],powerups:[{x:6,y:5,type:'triple'}],mines:[]});a.tick(now+600);const mineState=a.getState();const speedy={...runner,id:'speedy',body:[{x:5,y:5},{x:4,y:5},{x:3,y:5}],score:0,high:0,mineCharges:0,speedUntil:0,nextMoveAt:0};a.setState({players:[speedy],coins:[],powerups:[{x:6,y:5,type:'speed'}],mines:[]});a.tick(now+800);const boosted=a.getState().players[0];return {selfDied,deathFx,mineDropped,mineDropCount,mineChargeUsed,mineKills,rareChestScore:scorer.score,speedDuration:boosted.speedUntil-(now+800),boostedStep:boosted.nextMoveAt-(now+800)};});
 assert.deepEqual(mechanics,{selfDied:true,deathFx:true,mineDropped:true,mineKills:true,mineDropCount:1,mineChargeUsed:0,rareChestScore:3,speedDuration:5000,boostedStep:77});
 assert.deepEqual(errors,[]);await context.close();
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
});

test('published Snaky Dragons page works on a mobile browser', { skip: !process.env.GAMEARCADE_URL }, async () => {
 let browser;
 try {
  browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{localStorage.setItem('scorchedowl-privacy-intro-v1','complete');localStorage.setItem('scorchedowl-analytics-consent','rejected');});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAMEARCADE_URL+'snake-coins.html?live-check='+Date.now(),{waitUntil:'networkidle'});
  assert.match(await page.title(),/Snaky Dragons/);
  for(const id of ['createPrivate','hostPublic','joinRandom','joinPrivate','arena','leaderboard'])assert.equal(await page.locator('#'+id).isVisible(),true,'published Snaky Dragons should expose '+id);
  assert.equal(await page.locator('#arcade-main-nav .arcade-nav-group').nth(1).locator('a').count(),2);
  assert.ok(await page.locator('#arena').evaluate(el=>el.getBoundingClientRect().width>300),'the published arena should fit a phone viewport');
  await page.locator('.rules').evaluate(el=>{el.open=true;});
  assert.match(await page.locator('.rules').innerText(),/five seconds/i);
  assert.deepEqual(errors,[],'published Snaky Dragons should not throw JavaScript errors');
  await context.close();
 } finally {if(browser)await browser.close();}
});
