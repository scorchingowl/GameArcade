const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class FakeElement {
  constructor(id = '', dataset = {}) {
    this.id = id;
    this.dataset = dataset;
    this.style = { setProperty(name, value) { this[name] = value; } };
    this.textContent = '';
    this.disabled = false;
    this.value = 'Player';
    this.listeners = {};
    this.classList = { toggle() {} };
  }
  getBoundingClientRect() {
    if (this.id === 'arena') return { left: 0, top: 0, width: 1000, height: 500, right: 1000, bottom: 500 };
    if (this.id === 'pad1') return { left: 70, right: 83, top: 172, bottom: 282, width: 13, height: 110 };
    if (this.id === 'pad2') return { left: 917, right: 930, top: 172, bottom: 282, width: 13, height: 110 };
    if (this.id === 'ball') return { left: 0, right: 15, top: 0, bottom: 15, width: 15, height: 15 };
    return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
  }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  dispatch(type, extra = {}) {
    for (const fn of this.listeners[type] || []) fn({
      type, preventDefault() {}, pointerId: 1, clientX: 10, clientY: 10, ...extra
    });
  }
  setPointerCapture() {}
}

function loadGame() {
  const html = fs.readFileSync('pong.html', 'utf8');
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map(match => match[1]).filter(script => script.trim());
  assert.equal(scripts.length, 1, 'expected exactly one inline game script');

  const ids = [
    'notice','connection','modeLabel','pad1','pad2','ball','s1','s2','start','reset',
    'arena','create','join','leave','roomInfo','roomCode','roleText','playerName',
    'roomInput','gameHint','tttStatus','tttReset'
  ];
  const elements = Object.fromEntries(ids.map(id => [id, new FakeElement(id)]));
  elements.start.textContent = 'Start game';
  elements.notice.textContent = 'Online play is ready to connect. Create a room to invite a friend.';
  const moveButtons = [
    new FakeElement('', { move: 'p1up' }), new FakeElement('', { move: 'p1down' }),
    new FakeElement('', { move: 'p2up' }), new FakeElement('', { move: 'p2down' })
  ];
  const cells = Array.from({ length: 9 }, (_, i) => new FakeElement('', { cell: String(i) }));
  const documentListeners = {};
  const document = {
    getElementById: id => elements[id] || null,
    addEventListener(type, fn) { (documentListeners[type] ||= []).push(fn); },
    querySelectorAll(selector) {
      if (selector === '[data-move]') return moveButtons;
      if (selector === '[data-cell]') return cells;
      return [];
    }
  };
  let rafId = 0, clock = 1000;
  const rafCallbacks = new Map();
  const intervalCallbacks = new Map();
  let intervalId = 0;
  const window = { supabase: undefined, addEventListener() {} };
  const RoomUI = { mount() {}, setRoom() {}, setConnecting() {}, setStatus() {}, setPeer() {}, setDisconnected() {}, setLeaveEnabled() {}, getName: () => 'Player' };
  const context = {
    window, document, console, Math, Date, RoomUI,
    performance: { now: () => clock },
    requestAnimationFrame(fn) { const id = ++rafId; rafCallbacks.set(id, fn); return id; },
    cancelAnimationFrame(id) { rafCallbacks.delete(id); },
    setInterval(fn) { const id = ++intervalId; intervalCallbacks.set(id, fn); return id; },
    clearInterval(id) { intervalCallbacks.delete(id); },
  };
  vm.runInNewContext(scripts.join('\n'), context, { timeout: 1000 });
  return { elements, moveButtons, cells, rafCallbacks, intervalCallbacks, setClock: n => { clock = n; } };
}

test('game script initialises without browser runtime errors', () => {
  const game = loadGame();
  assert.equal(game.elements.start.textContent, 'Start game');
  assert.equal(game.elements.notice.textContent, 'Online play is ready to connect. Create a room to invite a friend.');
});

test('Start starts the Pong animation and Reset stops it', () => {
  const game = loadGame();
  const ballBefore = game.elements.ball.style.left;
  game.elements.start.dispatch('click');
  assert.equal(game.elements.start.textContent, 'Pause');
  assert.ok(game.rafCallbacks.size > 0, 'animation frame should be scheduled');
  const [id, callback] = game.rafCallbacks.entries().next().value;
  game.rafCallbacks.delete(id);
  game.setClock(1050);
  callback(1050);
  assert.notEqual(game.elements.ball.style.left, ballBefore, 'ball should move during animation');
  game.elements.reset.dispatch('click');
  assert.equal(game.elements.start.textContent, 'Start game');
  assert.equal(game.elements.s1.textContent, 0);
});

test('mobile paddle buttons move the corresponding paddle', () => {
  const game = loadGame();
  const before = game.elements.pad1.style.top;
  game.moveButtons[0].dispatch('pointerdown', { pointerId: 31 });
  assert.notEqual(game.elements.pad1.style.top, before);
  game.moveButtons[0].dispatch('pointerup', { pointerId: 31 });
  const rightBefore = game.elements.pad2.style.top;
  game.moveButtons[3].dispatch('pointerdown', { pointerId: 32 });
  assert.notEqual(game.elements.pad2.style.top, rightBefore);
  game.moveButtons[3].dispatch('pointerup', { pointerId: 32 });
});

test('two Pong paddle buttons can be held simultaneously and released independently', () => {
  const game = loadGame();
  game.moveButtons[0].dispatch('pointerdown', { pointerId: 11 });
  game.moveButtons[3].dispatch('pointerdown', { pointerId: 22 });
  assert.equal(game.intervalCallbacks.size, 2, 'each pressed button should have its own repeat timer');
  const leftBefore = game.elements.pad1.style.top;
  const rightBefore = game.elements.pad2.style.top;
  for (const repeat of game.intervalCallbacks.values()) repeat();
  assert.notEqual(game.elements.pad1.style.top, leftBefore, 'Player 1 should keep moving');
  assert.notEqual(game.elements.pad2.style.top, rightBefore, 'Player 2 should keep moving');
  game.moveButtons[0].dispatch('pointerup', { pointerId: 11 });
  assert.equal(game.intervalCallbacks.size, 1, 'releasing Player 1 must not stop Player 2');
  const rightAfterRelease = game.elements.pad2.style.top;
  for (const repeat of game.intervalCallbacks.values()) repeat();
  assert.notEqual(game.elements.pad2.style.top, rightAfterRelease, 'Player 2 should continue moving');
  game.moveButtons[3].dispatch('pointerup', { pointerId: 22 });
  assert.equal(game.intervalCallbacks.size, 0, 'all repeat timers should stop when released');
});