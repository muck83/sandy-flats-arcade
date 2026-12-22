/* Loads sfa-avatar.js in Node with a stub page. load(profile) gives a fresh SFA_AVATAR whose saved g99 profile is `profile`.
   The companions (sfa-companions.js) come too, as ._companions; opt.plain leaves them out. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function load(profile, opt) {
  var store = { g99: profile || null };
  function el() { return { style: {}, textContent: '', appendChild: function () { }, setAttribute: function () { } }; }
  var w = {
    document: { getElementById: function () { return null; }, createElement: el, head: el(), documentElement: el(), addEventListener: function () { } },
    addEventListener: function () { }, setTimeout: function () { }, setInterval: function () { }, clearTimeout: function () { }, console: console,
    localStorage: { getItem: function () { return null; }, setItem: function () { } }, location: { pathname: '/avatar.html', hash: '' }, navigator: {}
  };
  w.window = w;
  w.SFA = { store: { get: function (k, d) { return store[k] == null ? d : store[k]; }, set: function (k, v) { store[k] = v; } } };
  vm.createContext(w);
  ['sfa-avatar.js', 'sfa-companions.js'].forEach(function (f, i) { if (!i || !(opt && opt.plain)) vm.runInContext(fs.readFileSync(path.join(__dirname, '../..', f), 'utf8'), w); });
  w.SFA_AVATAR._companions = w.SFA_COMPANIONS;
  return w.SFA_AVATAR;
};
