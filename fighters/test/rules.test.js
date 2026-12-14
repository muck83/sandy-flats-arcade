'use strict';
var test = require('node:test');
var assert = require('node:assert');
var fs = require('fs');
var path = require('path');
var cp = require('child_process');

var root = path.join(__dirname, '..', '..');
var rules = JSON.parse(fs.readFileSync(path.join(root, 'showdown', 'database.rules.json'), 'utf8')).rules;

test('every top-level section of main rules is kept unchanged', function () {
  var base;
  try {
    base = cp.execSync('git show origin/main:showdown/database.rules.json', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    base = cp.execSync('git show main:showdown/database.rules.json', { cwd: root, encoding: 'utf8' });
  }
  var mainRules = JSON.parse(base).rules;
  var keys = Object.keys(mainRules);
  assert.ok(keys.indexOf('rooms') >= 0);
  keys.forEach(function (k) {
    assert.ok(k in rules, 'rules lost the "' + k + '" section from main');
    assert.deepStrictEqual(rules[k], mainRules[k], 'rules section "' + k + '" differs from main');
  });
});

test('fights branch exists and cannot be listed', function () {
  assert.ok(rules.fights);
  assert.ok(!rules.fights['.read']);
  assert.ok(rules.fights.$pin['.read']);
});

test('only the owner writes players, answers, crowd and cheers', function () {
  var pin = rules.fights.$pin;
  assert.match(pin.players.$uid['.write'], /auth\.uid === \$uid/);
  assert.match(pin.answers.$r.$uid['.write'], /auth\.uid === \$uid/);
  assert.match(pin.crowd.$uid['.write'], /auth\.uid === \$uid/);
  assert.match(pin.cheers.$uid['.write'], /auth\.uid === \$uid/);
  assert.match(pin['.write'], /child\('host'\)\.val\(\) === auth\.uid/);
  assert.match(pin['.write'], /86400000/);
});

test('no em dashes in new student text', function () {
  var files = [];
  var top = path.join(root, 'fighters.html');
  if (fs.existsSync(top)) files.push(top);
  ['fighters', path.join('fighters', 'packs')].forEach(function (d) {
    var dir = path.join(root, d);
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(function (f) {
      if (/\.js$/.test(f)) files.push(path.join(dir, f));
    });
  });
  files.forEach(function (f) {
    assert.ok(fs.readFileSync(f, 'utf8').indexOf('—') < 0, f + ' has an em dash');
  });
});
