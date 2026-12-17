// One Image: A Friendly Robot Trying to Bake Bread — entrypoint.
// Node 22, standard library only. The original picture sits beside this
// file as entry.png (JPEG bytes, which the gate accepts); running the
// program validates it and copies it to /output/entry.png for the judge.
// Locally, MAKEFUN_OUTPUT_DIR stands in for /output.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const bytes = readFileSync(source);

// The gate wants a whole PNG or JPEG, exactly 1024x1024, at most 1 MiB.
// Walk the JPEG markers to the start-of-frame segment and read the
// dimensions from there, so a wrong-sized picture fails here, not there.
if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('entry.png: not a JPEG');
let pos = 2;
let width = 0;
let height = 0;
while (pos + 4 <= bytes.length) {
  if (bytes[pos] !== 0xff) throw new Error(`entry.png: lost marker sync at ${pos}`);
  const marker = bytes[pos + 1];
  const segLen = bytes.readUInt16BE(pos + 2);
  if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
    height = bytes.readUInt16BE(pos + 5);
    width = bytes.readUInt16BE(pos + 7);
    break;
  }
  pos += 2 + segLen;
}
if (width !== 1024 || height !== 1024) throw new Error(`entry.png: ${width}x${height}, want 1024x1024`);
const size = statSync(source).size;
if (size > 1024 * 1024) throw new Error('entry.png: over 1 MiB');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, 'entry.png'));
console.log(`proud robot, lopsided loaf: entry.png 1024x1024, ${size} bytes -> ${outDir}`);
