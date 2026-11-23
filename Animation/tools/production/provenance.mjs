#!/usr/bin/env node
/** Explicit, project-neutral input snapshots. No implicit globbing/output capture. */
import {readFile, writeFile, realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export async function snapshotFiles(root, files) {
  const base = await realpath(root);
  if (!Array.isArray(files) || !files.length) throw new TypeError('A nonempty explicit input list is required');
  const result = Object.create(null);
  for (const file of [...files].sort()) {
    if (typeof file !== 'string' || !file || path.isAbsolute(file) || file.split(/[\\/]/).some(s => s === '..' || s === '.') || file.includes('\\')) {
      throw new TypeError('Use root-relative forward-slash input paths without dot segments');
    }
    if (Object.hasOwn(result, file)) throw new TypeError(`Duplicate input: ${file}`);
    const resolved = await realpath(path.resolve(base, file));
    const relative = path.relative(base, resolved);
    if (relative.startsWith('..' + path.sep) || relative === '..' || path.isAbsolute(relative)) throw new Error(`Input escapes root: ${file}`);
    result[file] = createHash('sha256').update(await readFile(resolved)).digest('hex');
  }
  return result;
}
export function manifestDiff(expected, actual) {
  return {
    added: Object.keys(actual).filter(k => !Object.hasOwn(expected, k)).sort(),
    removed: Object.keys(expected).filter(k => !Object.hasOwn(actual, k)).sort(),
    changed: Object.keys(expected).filter(k => Object.hasOwn(actual, k) && expected[k] !== actual[k]).sort()
  };
}
export function assertManifest(expected, actual) {
  const diff = manifestDiff(expected, actual);
  if (Object.values(diff).some(list => list.length)) throw new Error('Source drift: ' + JSON.stringify(diff));
  return diff;
}
async function main() {
  const [mode, configFile, manifestFile, ...extra] = process.argv.slice(2);
  if (!['snapshot', 'verify'].includes(mode) || !configFile || !manifestFile || extra.length) {
    throw new Error('Usage: node provenance.mjs snapshot|verify <inputs.json> <manifest.json>');
  }
  const configPath = path.resolve(configFile);
  const config = JSON.parse(await readFile(configPath, 'utf8'));
  if (typeof config.root !== 'string') throw new TypeError('config.root must be a directory relative to the config file');
  const current = await snapshotFiles(path.resolve(path.dirname(configPath), config.root), config.files);
  if (mode === 'snapshot') {
    if (path.resolve(manifestFile) === configPath) throw new Error('Do not overwrite the inputs config');
    const output = path.resolve(manifestFile);
    const root = path.resolve(path.dirname(configPath), config.root);
    if (config.files.some(file => path.resolve(root, file) === output)) throw new Error('Do not overwrite an input with its snapshot');
    await writeFile(output, JSON.stringify(current, null, 2) + '\n', {flag: 'wx'});
    console.log('Wrote frozen input snapshot; existing manifests are never overwritten');
  } else {
    assertManifest(JSON.parse(await readFile(manifestFile, 'utf8')), current);
    console.log('PASS: frozen inputs match');
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
