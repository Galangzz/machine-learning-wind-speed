// Download a finished ElevenLabs generation to public/audio/.
// Usage: node scripts/download-audio.mjs <url> <scene-0N.mp3>
import fs from 'node:fs';
import path from 'node:path';

const [url, name] = process.argv.slice(2);
if (!url || !name) {
  console.error('usage: node scripts/download-audio.mjs <url> <scene-0N.mp3>');
  process.exit(2);
}
const out = path.resolve('public/audio', name);
const response = await fetch(url);
if (!response.ok) {
  console.error(`download failed: ${response.status}`);
  process.exit(1);
}
fs.writeFileSync(out, Buffer.from(await response.arrayBuffer()));
console.log(`${name}: ${fs.statSync(out).size} bytes`);
