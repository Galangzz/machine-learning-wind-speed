// Build subtitles from the narration text and the measured audio durations.
// Timing is sentence-level: each sentence gets a span proportional to its
// character count inside its scene, split across its cues. Not word-accurate,
// and documented as such in README.
import fs from 'node:fs';
import path from 'node:path';

const NARRATION = path.resolve('narration');
const AUDIO = JSON.parse(fs.readFileSync(path.resolve('src/data/audio.json'), 'utf8'));
const OUT = path.resolve('captions/wind-forecast-explainer.srt');

const LINE_MAX = 42;

const pad = (value, size = 2) => String(value).padStart(size, '0');
const stamp = (seconds) => {
  const ms = Math.round(seconds * 1000);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const rest = ms % 1000;
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(rest, 3)}`;
};

/** Greedy wrap that never exceeds LINE_MAX, splitting long words only as a last resort. */
const wrapLines = (text) => {
  const lines = [];
  let current = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (!current.length) {
      current = word;
    } else if (`${current} ${word}`.length <= LINE_MAX) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current.length) lines.push(current);
  return lines;
};

/** Group lines into two-line cues. */
const toCues = (text) => {
  const lines = wrapLines(text);
  const cues = [];
  for (let index = 0; index < lines.length; index += 2) {
    cues.push(lines.slice(index, index + 2).join('\n'));
  }
  return cues;
};

const scenes = Object.keys(AUDIO.durations)
  .sort()
  .map((id) => ({
    id,
    duration: AUDIO.durations[id],
    text: fs.readFileSync(path.join(NARRATION, `${id}.txt`), 'utf8').trim(),
  }));

let clock = 0;
const captions = [];

for (const scene of scenes) {
  const sentences = scene.text.match(/[^.!?]+[.!?]+/g) ?? [scene.text];
  const totalChars = sentences.reduce((sum, sentence) => sum + sentence.length, 0);
  let cursor = clock;

  for (const sentence of sentences) {
    const sentenceSpan = (sentence.length / totalChars) * scene.duration;
    const cues = toCues(sentence.trim());
    const cueChars = cues.reduce((sum, cue) => sum + cue.length, 0);
    let cueStart = cursor;

    for (const cue of cues) {
      const span = (cue.length / cueChars) * sentenceSpan;
      captions.push({from: cueStart, to: cueStart + span, text: cue});
      cueStart += span;
    }
    cursor += sentenceSpan;
  }
  clock += scene.duration;
}

const srt = captions
  .map((caption, index) => `${index + 1}\n${stamp(caption.from)} --> ${stamp(caption.to)}\n${caption.text}\n`)
  .join('\n');

fs.mkdirSync(path.dirname(OUT), {recursive: true});
fs.writeFileSync(OUT, srt);
console.log(`${captions.length} cues · ${stamp(clock)} · ${OUT}`);
