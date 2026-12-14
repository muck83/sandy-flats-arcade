// Loads sfa-algebra.js into Node for the tests (it only touches the page when it draws).
var fs = require('fs'), path = require('path'), vm = require('vm');
var win = {}, ctx = { window: win, document: {}, console: console, setTimeout: setTimeout };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../sfa-algebra.js'), 'utf8'), ctx);
module.exports = win.SFA_ALG;
