/* Prosody director: turns one narrated line into a performance plan that any TTS engine can follow.
 *
 * Input is either a plain narrated line (with the repo's '~' / '~~' pause marks) or a "direction": the same words
 * with light markup that a person or an LLM writes per line:
 *
 *   [warm] [curious] [excited] [gentle] [thinking] [calm]   mood for what follows (until the next mood tag)
 *   ~ or [pause]          short thinking pause (0.6 s, as in voice.json)
 *   ~~ or [long pause]    longer pause (1.1 s)
 *   [beat]                tiny breath between list items (0.25 s)
 *   *word*                emphasis on a key word or number
 *
 * Without markup, autoDirect() adds moods and emphasis from simple rules (praise, gentle correction, questions,
 * number words), so every existing line gets something better than the flat fallback.
 *
 * plan(line) returns { phrases: [ { mood, rate, pitch, volume, question, gapAfter, segs: [ {text, emph} ] } ] }.
 * The browser player speaks every seg as its own SpeechSynthesisUtterance and waits gapAfter seconds of real
 * silence between phrases; the Kokoro renderer synthesises each phrase in one pass at the phrase's rate/pitch and
 * splices the same silences in.
 */
(function (root) {
  'use strict';

  var BASE = { rate: 0.9, pitch: 1.0, volume: 1.0 };          // the engine's current fallback rate
  var PAUSE = { '~': 0.6, '~~': 1.1, beat: 0.25 };            // from g23/tools/voice.json
  // rate and pitch are multipliers on BASE; values chosen to stay "expressive, not a cartoon"
  var MOODS = {
    calm:     { rate: 1.00, pitch: 1.00, volume: 1.00 },
    warm:     { rate: 0.96, pitch: 1.05, volume: 1.00 },
    excited:  { rate: 1.06, pitch: 1.14, volume: 1.00 },
    curious:  { rate: 0.98, pitch: 1.08, volume: 1.00 },
    thinking: { rate: 0.90, pitch: 1.00, volume: 0.95 },
    gentle:   { rate: 0.92, pitch: 0.96, volume: 0.90 }
  };
  var EMPH = { rate: 0.88, pitch: 1.06, volume: 1.0 };        // applied on top of the phrase's mood
  var QUESTION_LIFT = 1.06;                                   // pitch lift for a phrase that ends in '?'

  var NUM = '(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|' +
    'sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|' +
    'halves|half|thirds?|quarters?|fourths?|fifths?|sixths?|eighths?|sixes|\\d+)';
  // a run of number words such as "three hundred fifty-two", "seven ones", "four times twelve"
  var NUM_RUN = new RegExp('\\b' + NUM + '(?:[- ]' + NUM + ')*(?:\\s(?:ones|tens|hundreds|times))?\\b', 'gi');

  var PRAISE = /^(yes|yes!|well done|you got it|you did it|great|nice|wonderful|two different ways|another way|your notes are complete)/i;
  var THANKS = /^(thank you|welcome back)/i;
  var SOFT = /^(not quite|not this time|that looks like a small slip|oops|almost|check the|try )/i;
  var ASK = /^(quick question)/i;

  /* Add markup to a plain line by rule. Keeps the words exactly; only adds tags and *emphasis*. */
  function autoDirect(line) {
    var parts = String(line).split(/(~~|~)/);
    var out = [], first = true;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p === '~' || p === '~~') { out.push(p); continue; }
      var t = p.trim(); if (!t) continue;
      var mood = 'calm';
      if (PRAISE.test(t)) mood = first ? 'excited' : 'warm';
      else if (THANKS.test(t)) mood = 'warm';
      else if (SOFT.test(t)) mood = 'gentle';
      else if (ASK.test(t)) mood = 'curious';
      else if (/\?$/.test(t) || (!/[.!]$/.test(t) && /^[^.!]*\?/.test(parts.slice(i + 1).join(' ')))) mood = 'curious'; // part of a question
      else if (!first) mood = out.length && /\[(excited|warm)\]/.test(out.join(' ')) ? 'warm' : 'calm';
      t = t.replace(NUM_RUN, function (m, at, all) {
        // "a ten", "another one", "break one" are not quantities worth stressing
        if (/^(one|ten)$/i.test(m) && /\b(a|another|each|break|breaking)\s+$/i.test(all.slice(0, at))) return m;
        return '*' + m + '*';
      });
      out.push('[' + mood + '] ' + t);
      first = false;
    }
    return out.join(' ');
  }

  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function round(x) { return Math.round(x * 100) / 100; }

  /* Parse a direction (or a plain line, which is auto-directed first) into a plan. */
  function plan(line, opts) {
    opts = opts || {};
    var dir = /\[(warm|curious|excited|gentle|thinking|calm|pause|long pause|beat)\]|\*/.test(line) ? line : autoDirect(line);
    // tokens: tags, pause marks, and text
    var toks = dir.split(/(\[[a-z ]+\]|~~|~)/i).filter(function (x) { return x && x.trim(); });
    var phrases = [], mood = 'calm', cur = null;
    function open() { if (!cur) { cur = { mood: mood, text: '' }; } }
    function close(gap) {
      if (cur && cur.text.trim()) { cur.gapAfter = gap; phrases.push(cur); }
      else if (phrases.length) phrases[phrases.length - 1].gapAfter += gap;
      cur = null;
    }
    toks.forEach(function (tk) {
      var t = tk.trim().toLowerCase();
      if (t === '~' || t === '[pause]') return close(PAUSE['~']);
      if (t === '~~' || t === '[long pause]') return close(PAUSE['~~']);
      if (t === '[beat]') return close(PAUSE.beat);
      var m = /^\[([a-z]+)\]$/.exec(t);
      if (m && MOODS[m[1]]) { if (cur && cur.text.trim()) close(0); mood = m[1]; return; }
      if (m) return; // unknown tag: ignore, never speak it
      open(); cur.text += (cur.text ? ' ' : '') + tk.trim();
    });
    close(0);
    phrases.forEach(function (ph) {
      var md = MOODS[ph.mood] || MOODS.calm;
      ph.question = /\?\s*$/.test(ph.text.replace(/\*/g, ''));
      ph.rate = round(clamp(BASE.rate * md.rate, 0.5, 1.5));
      ph.pitch = round(clamp(BASE.pitch * md.pitch * (ph.question ? QUESTION_LIFT : 1), 0.5, 1.6));
      ph.volume = round(clamp(BASE.volume * md.volume, 0, 1));
      // split on *emphasis* into segments
      ph.segs = ph.text.split(/(\*[^*]+\*)/).filter(function (s) { return s.trim(); }).map(function (s) {
        var e = /^\*.*\*$/.test(s.trim());
        return { text: s.replace(/\*/g, '').trim(), emph: e };
      });
      ph.plain = ph.segs.map(function (s) { return s.text; }).join(' ').replace(/\s+([,.!?;:])/g, '$1');
      delete ph.text;
    });
    return { direction: dir, phrases: phrases };
  }

  /* Flatten a plan into the utterance list the browser speaks. Emphasis segments get EMPH on top of the mood.
   * If opts.emphasis is false, each phrase is one utterance (smoother on voices that leave gaps between utterances). */
  function utterances(p, opts) {
    opts = opts || {}; var emphasis = opts.emphasis !== false;
    var out = [];
    p.phrases.forEach(function (ph) {
      var segs = emphasis ? ph.segs : [{ text: ph.plain, emph: false }];
      segs.forEach(function (s, i) {
        var last = i === segs.length - 1;
        out.push({
          text: s.text,
          rate: round(s.emph ? ph.rate * EMPH.rate : ph.rate),
          pitch: round(s.emph ? ph.pitch * EMPH.pitch : ph.pitch),
          volume: round(s.emph ? Math.min(1, ph.volume * EMPH.volume) : ph.volume),
          gapAfter: last ? ph.gapAfter : 0,
          emph: s.emph, mood: ph.mood
        });
      });
    });
    return out;
  }

  var gen = 0;
  /* Browser player. Returns a stop() function. Real silences between phrases (setTimeout), not commas. */
  function speak(line, opts) {
    opts = opts || {};
    var synth = root.speechSynthesis; if (!synth) { if (opts.onend) opts.onend(); return function () { }; }
    var list = utterances(plan(line), opts), i = 0, stopped = false, timer = null, me = ++gen;
    synth.cancel();
    function next() {
      if (stopped) return;
      if (i >= list.length) { if (opts.onend) opts.onend(); return; }
      var u = list[i++], su = new root.SpeechSynthesisUtterance(u.text);
      su.rate = u.rate; su.pitch = u.pitch; su.volume = u.volume; su.lang = opts.lang || 'en-US';
      if (opts.voice) su.voice = opts.voice;
      // a newer speak(), or anyone calling speechSynthesis.cancel() (as g23/engine.js does), ends this line: without
      // this the pending gap timer would carry on speaking the next phrase after a cancel
      su.onend = function () { if (stopped || me !== gen) return; timer = setTimeout(function () { if (me === gen) next(); }, u.gapAfter * 1000); };
      su.onerror = function (e) { if (e && /interrupted|canceled/.test(e.error)) { stopped = true; return; } su.onend(); };
      if (opts.onseg) opts.onseg(u, i - 1);
      synth.speak(su);
    }
    next();
    return function stop() { stopped = true; clearTimeout(timer); synth.cancel(); };
  }

  /* What the engine does today, for comparison: one utterance, rate 0.9, '~' read as a comma. */
  function speakFlat(line, opts) {
    opts = opts || {};
    var synth = root.speechSynthesis; if (!synth) return function () { };
    synth.cancel();
    var u = new root.SpeechSynthesisUtterance(String(line).replace(/~+/g, ', '));
    u.rate = 0.9; u.lang = opts.lang || 'en-US'; if (opts.voice) u.voice = opts.voice;
    if (opts.onend) u.onend = opts.onend;
    synth.speak(u);
    return function () { synth.cancel(); };
  }

  /* Pick the most natural installed English voice. Neural/"Natural"/"Online" voices (Edge, Windows 11, recent
   * macOS/iOS "Enhanced"/"Premium", Google's network voices in Chrome) sound far better than the old local ones. */
  function bestVoice(voices) {
    var en = (voices || []).filter(function (v) { return /^en[-_]/i.test(v.lang); });
    var rank = [/natural|neural/i, /online/i, /premium|enhanced/i, /google us english/i, /samantha|ava|allison|aria|jenny|zira/i, /en[-_]us/i];
    for (var r = 0; r < rank.length; r++) {
      var hit = en.filter(function (v) { return rank[r].test(v.name) || rank[r].test(v.lang); });
      var f = hit.filter(function (v) { return /female|aria|jenny|ava|samantha|allison|zira|emma|libby|sonia/i.test(v.name); });
      if (f.length) return f[0];
      if (hit.length) return hit[0];
    }
    return en[0] || null;
  }

  var api = { plan: plan, autoDirect: autoDirect, utterances: utterances, speak: speak, speakFlat: speakFlat, bestVoice: bestVoice, MOODS: MOODS, PAUSE: PAUSE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VoiceDirector = api;
})(typeof window !== 'undefined' ? window : globalThis);
