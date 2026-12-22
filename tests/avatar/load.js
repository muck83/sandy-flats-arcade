/* Loads sfa-avatar.js in Node with a stub page. load(profile) gives a fresh SFA_AVATAR whose saved g99 profile is `profile`. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function load(profile, file) {
  var store = { g99: profile || null };
  function el() { return { style: {}, textContent: '', appendChild: function () { }, setAttribute: function () { } }; }
  var w = {
    document: { getElementById: function () { return null; }, createElement: el, head: el(), documentElement: el(), addEventListener: function () { } },
    addEventListener: function () { }, setTimeout: function () { }, setInterval: function () { }, clearTimeout: function () { }, console: console,
    localStorage: { getItem: function () { return null; }, setItem: function () { } }, location: { pathname: '/avatar.html', hash: '' }, navigator: {}
  };
  w.window = w;
  w.SFA = { store: { get: function (k, d) { return store[k] == null ? d : store[k]; }, set: function (k, v) { store[k] = v; } } };
  vm.runInNewContext(fs.readFileSync(file || path.join(__dirname, '../../sfa-avatar.js'), 'utf8'), w);
  return w.SFA_AVATAR;
};
