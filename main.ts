// Boost X entry (Node 22, standard library only).
//
// The entry is the posts themselves: up to 4 of my own posts on X, each one a
// quote of a different one of make.fun's newest posts on x.com/makefunai, all
// from the one public account @pumagin, each carrying make.fun (or @makefunai)
// and my play code in its own words. This program only hands in their
// addresses: it reads POSTS.json from the repository root, checks it is a
// list of 1 to 4 addresses of my own X posts, and copies it byte for byte to
// the output directory. Nothing it writes is scored: the house reads
// POSTS.json from the repository and the posts' reposts, quotes and likes
// from X.
//
// Run the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// It prints nothing on success and exits 0. Run it twice: the two runs must
// write the same bytes.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// One of my own posts, as X's Share button gives it. The id is digits only.
const POST_URL = /^https:\/\/(www\.)?(x\.com|twitter\.com)\/pumagin\/status\/\d+$/;

const sourcePath = join(BOT_DIR, 'POSTS.json');
let raw;
try {
  raw = readFileSync(sourcePath, 'utf8');
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

let parsed;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
  console.error('POSTS.json must be an object holding a "posts" list.');
  process.exit(1);
}

const posts = parsed.posts;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must hold a "posts" list of 1 to 4 addresses.');
  process.exit(1);
}

for (const [index, url] of posts.entries()) {
  if (typeof url !== 'string' || !POST_URL.test(url)) {
    console.error(`POSTS.json entry ${index} is not one of my X post addresses: ${String(url)}`);
    process.exit(1);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outputPath = join(OUTPUT_DIR, 'POSTS.json');
try {
  copyFileSync(sourcePath, outputPath);
} catch (err) {
  console.error(`POSTS.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// Read back what was written: the two runs must hand the grader the same
// bytes this repository holds, so refuse to pass silently on a short copy.
if (!readFileSync(outputPath).equals(readFileSync(sourcePath))) {
  console.error('POSTS.json in the output directory differs from the repository copy.');
  process.exit(1);
}
