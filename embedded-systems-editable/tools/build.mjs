// Offline TeX compiler. Run `npm ci` first; the engine and package bundle come
// from the pinned npm dependency, not a live TeX server.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { TexEngine, unpackTarGz, parsePackIndex, defaultPacks } from 'glyphtex-engine';
const root = resolve(import.meta.dirname, '..');
process.chdir(root);
const asset = (name) => readFile(fileURLToPath(import.meta.resolve(name)));
const engine = await TexEngine.load(await asset('glyphtex-engine/wasm'));
engine.addFiles(await unpackTarGz(await asset('glyphtex-engine/bundle')));
const index = parsePackIndex(JSON.parse(await asset('glyphtex-engine/packs/index.json')));
for (const p of defaultPacks(index)) engine.addFiles(await unpackTarGz(await asset(`glyphtex-engine/packs/pack-${p.id}.tar.gz`)));
engine.addFile('main.tex', await readFile('main.tex'));
for (const folder of ['pages', 'artwork', 'fonts']) {
  for (const name of await readdir(folder)) {
    if (!/\.(tex|png|ttf)$/.test(name)) continue;
    engine.addFile(`${folder}/${name}`, await readFile(`${folder}/${name}`));
  }
}
const result = engine.compile({entry: 'main.tex'});
console.log(JSON.stringify(result, null, 2));
if (result.status === 'failed') process.exit(1);
await writeFile('preview.pdf', engine.pdf());
// Post-process the PDF to add clickable links (external URIs + internal
// chapter/topic jumps). The TeX engine cannot emit internal GoTo links, so
// this is done on the rendered PDF with PyMuPDF.
try {
  execSync('PYTHONPATH=/tmp/book-audit-deps/lib/python3.11/site-packages python3 tools/add_links.py preview.pdf', { stdio: 'inherit' });
} catch (e) {
  console.warn('link post-processing skipped:', e.message);
}
