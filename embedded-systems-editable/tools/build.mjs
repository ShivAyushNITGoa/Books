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
// Post-process the PDF to draw block-diagram overlays on top of text overlays.
// The TeX build paints text (\put) on top of the PNG backgrounds, so diagrams
// painted into the PNG would be covered. This redraws them on the PDF page,
// on top of everything, so they are always visible.
try {
  execSync('PYTHONPATH=/tmp/book-audit-deps/lib/python3.11/site-packages python3 tools/overlay_diagrams.py', { stdio: 'inherit' });
} catch (e) {
  console.warn('diagram overlay post-processing skipped:', e.message);
}
// Post-process the PDF to draw supplement-page diagrams as vector overlays.
// Supplement PNGs now contain only a blank diagram panel background; the
// step-by-step block diagrams are drawn here as crisp vector elements.
try {
  execSync('PYTHONPATH=/tmp/book-audit-deps/lib/python3.11/site-packages python3 tools/overlay_supplement_diagrams.py', { stdio: 'inherit' });
} catch (e) {
  console.warn('supplement diagram overlay post-processing skipped:', e.message);
}
// Post-process the PDF to draw supplement-page section text as vector
// overlays. Supplement PNGs now contain only section box backgrounds and
// labels; the text (formal model, analysis, worked example, takeaways)
// is drawn here as crisp, selectable vector text with LaTeX math
// converted to readable plain text.
try {
  execSync('PYTHONPATH=/tmp/book-audit-deps/lib/python3.11/site-packages python3 tools/overlay_supplement_text.py', { stdio: 'inherit' });
} catch (e) {
  console.warn('supplement text overlay post-processing skipped:', e.message);
}
// Post-process the PDF to add bookmarks (outline) and document metadata.
// A 407-page technical book needs navigable bookmarks for a good reader
// experience. This scans the built PDF, detects module/chapter/reference
// boundaries, and builds a hierarchical outline.
try {
  execSync('PYTHONPATH=/tmp/book-audit-deps/lib/python3.11/site-packages python3 tools/add_bookmarks.py', { stdio: 'inherit' });
} catch (e) {
  console.warn('bookmark post-processing skipped:', e.message);
}
// Post-process the PDF to add invisible searchable text to the 57 supplement
// pages (which are rendered as full-page PNG images with no selectable text)
// and the cover page. White text on white background is invisible but searchable.
try {
  execSync('PYTHONPATH=/tmp/book-audit-deps/lib/python3.11/site-packages python3 tools/add_searchable_text.py', { stdio: 'inherit' });
} catch (e) {
  console.warn('searchable text post-processing skipped:', e.message);
}
