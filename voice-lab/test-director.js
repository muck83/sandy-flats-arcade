// node voice-lab/test-director.js : checks the director without a browser (headless Chromium here has no voices)
const assert = require('assert'), D = require('./director.js'), lines = require('./lines.json');
const words = (s) => s.replace(/\[[a-z ]+\]|~+|\*/gi, ' ').replace(/[^a-z0-9' -]/gi, ' ').split(/\s+/).filter(Boolean).join(' ').toLowerCase();
for (const l of lines) {
  for (const src of [l.text, l.direction]) {
    const p = D.plan(src);
    // 1. the words spoken are exactly the line's words (no tag is ever read aloud, nothing dropped)
    assert.strictEqual(words(p.phrases.map((x) => x.plain).join(' ')), words(l.text), l.id);
    // 2. every '~' in the line becomes a real gap of at least 0.6 s
    const gaps = p.phrases.filter((x) => x.gapAfter >= 0.6).length;
    assert.strictEqual(gaps, (l.text.match(/~+/g) || []).length, l.id + ' gaps');
    // 3. sane ranges
    for (const ph of p.phrases) { assert(ph.rate >= 0.5 && ph.rate <= 1.5); assert(ph.pitch >= 0.5 && ph.pitch <= 1.6); }
  }
}
// questions are lifted, praise is brighter than correction
const q = D.plan(lines[0].direction).phrases.pop(); assert(q.question && q.pitch > 1.0);
assert(D.plan('Yes! ~ That\'s it.').phrases[0].pitch > D.plan('Not quite. ~ Have another try.').phrases[0].pitch);
// auto-direction marks numbers and moods
assert.match(D.autoDirect(lines[1].text), /\*sixes\*/); assert.match(D.autoDirect('Not quite. ~ Try again.'), /^\[gentle\]/);
// utterances: emphasis splits, gaps only at phrase ends
const u = D.utterances(D.plan(lines[0].direction));
assert(u.some((x) => x.emph) && u.filter((x) => x.gapAfter > 0).length === 3);
assert.strictEqual(D.utterances(D.plan(lines[0].direction), { emphasis: false }).length, 4);
// a mock speechSynthesis plays the whole line in order with timed gaps
const spoken = []; let t = 0;
globalThis.SpeechSynthesisUtterance = function (x) { this.text = x; };
globalThis.speechSynthesis = { cancel() {}, speak(su) { spoken.push([su.text, su.rate, su.pitch]); setTimeout(() => su.onend(), 1); } };
// a cancel (interrupted) mid-line stops the rest; a newer speak() supersedes an older one
let firstCut = []; globalThis.speechSynthesis = { cancel() {}, speak(su) { firstCut.push(su.text); setTimeout(() => su.onerror({ error: 'interrupted' }), 1); } };
D.speak(lines[0].direction, {});
setTimeout(() => { assert.strictEqual(firstCut.length, 1, 'stopped after interrupt');
globalThis.speechSynthesis = { cancel() {}, speak(su) { spoken.push([su.text, su.rate, su.pitch]); setTimeout(() => su.onend(), 1); } };
D.speak(lines[2].direction, { onend() {
  assert.deepStrictEqual(spoken.map((s) => s[0]), ['Yes!', "That's it."]);
  console.log('director ok:', lines.length, 'lines; auto-direction samples:');
  for (const l of lines) console.log('  ' + D.autoDirect(l.text));
} }); }, 50);
