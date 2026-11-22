# Embedded Systems Design — editable reconstruction (restarted)

**Work in progress.** This is a new reconstruction from the original PDF, not the missing previous project. The original remains unchanged. This first checkpoint covers physical PDF pages 1–120 only, not the full 350 pages; page files 121–350 and the previously corrected PDF have not been restored. Source findings and priorities are in `../book-technical-audit/REPORT.md`.

## What is editable

`pages/page-NNN.tex` contains positioned text spans extracted from physical page NNN. Change the text there; positions and font sizes use PDF big points. The `artwork/` PNG for each page contains flattened graphics after extraction of PDF text; it is **not** a fully editable diagram or an independently sourced image. Text baked into an image remains part of the image, and page 1 has no extractable text. The fixed-position layout preserves a starting point, not semantic structure: long edits will not reflow and may overlap other lines. Convert important sections and diagrams to semantic LaTeX and editable vector artwork during review. Image attribution and licensing remain as in the source and require review.

## Build

Build with Node.js 20+ and the pinned GlyphTeX engine (downloaded from the npm registry):

```sh
npm ci
npm run build
npm run check
```

**Build status:** the first 120 pages compile with the pinned GlyphTeX/Tectonic engine into `preview.pdf`. The bundle provides LaTeX packages and the redistributable DejaVu fonts are supplied in `fonts/` with their license. Only representative pages have been visually checked; render all pages and check missing glyphs and placement before using this output. The extraction scales each text span horizontally to its original bounding width: substantial edits need manual re-layout. The original's links and bookmarks are **not yet recreated**. Do not replace the original or rely on this checkpoint as a complete book.

## Editorial decisions in this checkpoint

- Physical page 8 contains overlapping original and later replacement versions of the contents; extracted text from the later layer is retained, while the older layer is omitted. Its listed folios and all destinations still need a cross-reference audit. Background shapes from both layers may remain and need visual review.
- Physical page 14 overlays an incomplete paragraph with a later complete replacement. The obsolete two lines have been omitted; the later replacement is retained. This is an editorial choice, not a new verified technical claim.
- Other spans are automated transcriptions; overlapped/obscured text, missing glyphs, reading order, equations, figures and content accuracy have **not** been fully checked. In particular, changes listed in the audit for later pages have not yet been applied.

## Reproducibility and safe editing

`tools/extract_first_batch.py` and `tools/extract_batch.py` were run with PyMuPDF against the source SHA-256 pinned in the script. It refuses to overwrite existing page sources or artwork, protecting editorial changes. Its output is a raw starting point: never replace reviewed pages with a fresh extraction without merging their edits. `tools/check_checkpoint.py` performs structural checks only; it cannot establish visual fidelity or correctness.

Next: inspect all reconstructed pages against the source, fix text/graphics and restore links; then add further batches, applying and testing the audit's safety-critical corrections and recording each change. Commit and push each validated batch on the current branch.

A page-by-page technical review and change log for physical pages 21–70 is in `REVIEW_021-070.md`. New diagrams on pages 36, 41, 52, 54, 58, 59 and 64 are conceptual; generation scripts are retained in `tools/`.

Review for physical pages 71–120: `REVIEW_071-120.md`. Worked calculations and tests are in `DEEP_DIVE_071-120.md` and `examples/`.
