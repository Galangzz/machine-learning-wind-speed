// Diagnostic only: the composition measures audio at render time.
// This file records the durations so the budget can be checked without a render.
import fs from 'node:fs';
import path from 'node:path';

const AUDIO = path.resolve('public/audio');
const OUT = path.resolve('src/data/audio.json');

const files = fs
  .readdirSync(AUDIO)
  .filter((name) => /^scene-\d{2}\.mp3$/.test(name))
  .sort();

const durations = {};
for (const file of files) {
  const buffer = fs.readFileSync(path.join(AUDIO, file));
  // MP3 duration from the first frame header is unreliable; ffprobe is the authority.
  const {execFileSync} = await import('node:child_process');
  const seconds = Number(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      path.join(AUDIO, file),
    ])
      .toString()
      .trim()
  );
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`no duration for ${file}`);
  // keep the buffer referenced so a truncated file is still read
  if (buffer.length < 10_000) throw new Error(`${file} looks truncated (${buffer.length} bytes)`);
  durations[file.replace('.mp3', '')] = seconds;
}

const total = Object.values(durations).reduce((sum, value) => sum + value, 0);
fs.writeFileSync(OUT, `${JSON.stringify({durations, totalSeconds: total}, null, 2)}\n`);
console.log(`${files.length} scenes · ${total.toFixed(2)}s · ${(total / 60).toFixed(2)} min`);
