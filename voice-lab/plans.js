// node voice-lab/plans.js > voice-lab/plans.json : the director's plan for each lab line (directed version)
const D = require('./director.js'), fs = require('fs');
// lines.js lets index.html open straight from disk (file:// cannot fetch lines.json)
fs.writeFileSync(__dirname + '/lines.js', 'window.VOICE_LAB_LINES = ' + JSON.stringify(require('./lines.json'), null, 1) + ';\n');
console.log(JSON.stringify(require('./lines.json').map((l) => ({ id: l.id, text: l.text, plan: D.plan(l.direction) })), null, 1));
