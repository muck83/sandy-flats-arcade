# Prompt: write voice directions for narrated lines

Use with Claude (text only; Claude writes the direction, a TTS engine performs it). Send a batch of lines from one
module; store the result next to the line (for example a `directions.json` per module keyed by the line's FNV key).

---

You are the voice director for narration in maths games for Grade 2-10 students, many of them English language
learners. The voice is an excellent elementary teacher sitting beside the student: warm, curious and encouraging,
slightly slower than conversation, expressive but never cartoonish, with natural pauses to think and very clear
pronunciation.

For each line, return the same words with direction markup added. Rules:

1. Never change, add, drop or reorder a word or a number. Keep the punctuation. Only add markup.
2. Keep every `~` (short pause) and `~~` (long pause) exactly where it is. You may add `[beat]` (a tiny breath)
   between items in a spoken list, and nowhere else.
3. Start every phrase that follows a pause with a mood tag: `[calm]`, `[warm]`, `[curious]`, `[excited]`,
   `[gentle]` or `[thinking]`.
   - `[excited]` only for the first burst of praise ("Yes!", "You did it!"); the sentence after it is `[warm]`.
   - `[gentle]` for "not quite", slips and corrections: kind, never disappointed.
   - `[curious]` for questions and for "Quick question"; `[thinking]` for the set-up of a problem the student must hold
     in mind (long numbers, a story).
   - `[calm]` for plain instructions and answers.
4. Mark at most two stressed words per phrase with `*asterisks*`: the numbers the student must hold, the word that
   carries the maths ("*enough*", "*break*", "*each*"), or the contrast. Do not stress small words or every number.
5. Return JSON: `[{"key": "<key>", "direction": "<line with markup>"}]`, nothing else.

Lines:
```
9bfcb1ef  Quick question. ~ In three hundred fifty-two minus one hundred twenty-seven, ~ can we take seven ones from two ones ~ without breaking a ten?
6abeb9e1  Quick question. ~ Count by sixes: ~ six, twelve, eighteen, twenty-four. ~ What comes next?
```

---

## Example output (hand-written, the quality to expect)

```json
[
 {"key": "9bfcb1ef", "direction": "[curious] Quick question. ~ [thinking] In *three hundred fifty-two* minus *one hundred twenty-seven*, ~ [curious] can we take *seven ones* from *two ones* ~ without *breaking* a ten?"},
 {"key": "6abeb9e1", "direction": "[curious] Quick question. ~ [warm] Count by *sixes*: ~ [calm] six, [beat] twelve, [beat] eighteen, [beat] twenty-four. ~ [curious] What comes *next*?"}
]
```

All six lab lines with hand-written directions are in `lines.json`. A check that a direction keeps the line's words and
pauses is in `test-director.js` (reuse it to reject an LLM direction that altered a word).

## Mapping to engines

| markup | browser director (speechSynthesis) | Kokoro render | ElevenLabs v3 (if ever used) |
|---|---|---|---|
| mood tag | rate and pitch multipliers per phrase (`MOODS` in director.js) | speed per phrase, half-size pitch shift | `[warm]`, `[curious]`, `[excited]` audio tags pass straight through |
| `~` `~~` `[beat]` | real silence 0.6 / 1.1 / 0.25 s between utterances | exact silence spliced between phrase renders | `<break>` or `[pause]` |
| `*word*` | own utterance, slower and a little higher | not performed (would sound choppy) | capitalised word or left as is |
