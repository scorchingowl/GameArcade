const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('adsense.js', 'utf8');
function boot(config) {
  const appended = [];
  const document = { head: { appendChild(node) { appended.push(node); } }, createElement(tag) { return { tagName: tag.toUpperCase() }; } };
  const window = { SCORCHED_OWL_ADSENSE: config };
  vm.runInNewContext(source, { window, document, encodeURIComponent });
  return { appended, window };
}
test('AdSense makes no request by default', () => {
  assert.equal(boot(undefined).appended.length, 0);
});
test('AdSense waits for a configured certified CMP', () => {
  assert.equal(boot({ publisherId: 'ca-pub-1234567890123456', cmpReady: false }).appended.length, 0);
});
test('AdSense Auto ads loads only with publisher ID and CMP readiness', () => {
  const result = boot({ publisherId: 'ca-pub-1234567890123456', cmpReady: true });
  assert.equal(result.appended.length, 1);
  assert.match(result.appended[0].src, /^https:\/\/pagead\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-/);
  assert.equal(result.appended[0].async, true);
  assert.equal(result.appended[0].crossOrigin, 'anonymous');
});
