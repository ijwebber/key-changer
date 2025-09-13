import { spawnSync } from 'child_process';

// All 12 keys (using sharps and flats)
const KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

function normalizeKey(key) {
  // Accepts both sharps and flats, returns canonical form
  const map = {
    'C#': 'Db', 'Db': 'Db',
    'D#': 'Eb', 'Eb': 'Eb',
    'F#': 'Gb', 'Gb': 'Gb',
    'G#': 'Ab', 'Ab': 'Ab',
    'A#': 'Bb', 'Bb': 'Bb',
    'C': 'C', 'D': 'D', 'E': 'E', 'F': 'F', 'G': 'G', 'A': 'A', 'B': 'B'
  };
  return map[key] || key;
}

function getKeyIndex(key) {
  key = normalizeKey(key);
  return KEYS.findIndex(k => k === key);
}

function getSemitoneDistance(from, to) {
  const fromIdx = getKeyIndex(from);
  const toIdx = getKeyIndex(to);
  if (fromIdx === -1 || toIdx === -1) throw new Error('Invalid key');
  let diff = toIdx - fromIdx;
  // Wrap to shortest path
  if (diff > 6) diff -= 12;
  if (diff < -6) diff += 12;
  return diff;
}

function main() {
  const [,, input, origKey, destKey] = process.argv;
  if (!input || !origKey || !destKey) {
    console.error('Usage: node index.js <input.mp3> <original_key> <desired_key>');
    process.exit(1);
  }
  const semitones = getSemitoneDistance(origKey, destKey);
  const ratio = Math.pow(2, semitones / 12);
  const output = input.replace(/(\.\w+)$/, `_${destKey}$1`);
  const ffmpegArgs = ['-i', input, '-af', `rubberband=pitch=${ratio}`, output];
  console.log(`Shifting ${input} from ${origKey} to ${destKey} (${semitones} semitones, ratio=${ratio.toFixed(5)})`);
  const result = spawnSync('ffmpeg', ffmpegArgs, { stdio: 'inherit' });
  if (result.error) {
    console.error('Error running ffmpeg:', result.error);
    process.exit(1);
  }
  console.log('Done! Output:', output);
}

main();