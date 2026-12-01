// entrants-daily 20261201 — five sponsor bounties run by mfnakmal on make.fun:
// a programmer one-liner room, a cat picture showdown, a dog picture showdown,
// a two-words-of-dread prompt and a sunset photo contest.
//
// The grader reads /output/BOUNTY.json; this program checks the list in the
// repository's BOUNTY.json is sane, then copies the file over untouched.
//
// Local run (stands in for /bot and /output):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const BOUNTY_PREFIX = 'https://make.fun/bounty/';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const source = join(BOT_DIR, 'BOUNTY.json');

let bounties: unknown;
try {
  bounties = JSON.parse(readFileSync(source, 'utf8')).bounties;
} catch (err) {
  fail(`BOUNTY.json in ${BOT_DIR} is missing or not valid JSON: ${(err as Error).message}`);
}

if (!Array.isArray(bounties) || bounties.length === 0) {
  fail('BOUNTY.json must hold a non-empty "bounties" array');
}
// Each address must be a make.fun bounty and appear only once: a repeated
// address adds no entrants and usually means a copy-paste slip.
const seen = new Set<string>();
for (const url of bounties) {
  if (typeof url !== 'string' || !url.startsWith(BOUNTY_PREFIX)) {
    fail(`not a make.fun bounty address: ${JSON.stringify(url)}`);
  }
  if (seen.has(url)) fail(`bounty listed twice: ${url}`);
  seen.add(url);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(source, join(OUTPUT_DIR, 'BOUNTY.json'));
} catch (err) {
  fail(`BOUNTY.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
}
