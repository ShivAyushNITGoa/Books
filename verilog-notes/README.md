# Verilog HDL — The Complete Concept Notes

A single, detailed reference note on Verilog: the language rules, the modeling
styles, the design patterns, and the verification and synthesis practice around
them. Written to be read end to end once and then kept open next to a compiler.

**Deliverable:** [`Verilog-Complete-Notes.pdf`](Verilog-Complete-Notes.pdf) — 143 pages,
34 chapters, 9 appendices, ~155 worked code examples and ~74 tables.

## What is inside

| Part | Chapters | Contents |
|---|---|---|
| I — Foundations | 1–6 | HDL vs software, standards, modules and hierarchy, lexical rules, data types, operators, expression width/sign rules |
| II — Modeling | 7–14 | Continuous assignments, procedural blocks and the simulation model, blocking vs non-blocking, control flow, tasks/functions, timing controls, gate-level/UDP, elaboration |
| III — Design patterns | 15–21 | Combinational blocks, registers/counters/LFSRs, memories, FSMs, FIFOs and handshakes, clocks/resets/CDC, tri-state I/O |
| IV — Verification | 22–26 | Testbench architecture, stimulus and self-checking, system tasks and file I/O, debugging, coverage and formal |
| V — Practice | 27–34 | Synthesizable subset, synthesis mapping, timing/STA/constraints, coding guidelines and lint, FPGA vs ASIC, Verilog ↔ SystemVerilog ↔ VHDL, a complete UART walkthrough, interview essentials |
| Appendices | A–I | Keywords, operator precedence, system tasks, directives, synthesis cheat sheet, error catalogue, glossary, references, lab exercises with solutions |

## Layout

```
verilog-notes/
├── Verilog-Complete-Notes.pdf   the deliverable
├── build_pdf.py                 markdown -> PDF renderer (reportlab + pygments)
├── requirements.txt
└── src/
    ├── 00-front.md              preface, how to read
    ├── 01-part1.md              Part I divider + chapters 1–2
    ├── 02-ch03-06.md            chapters 3–6
    ├── 03-part2a.md             Part II + chapters 7–11
    ├── 04-part2b.md             chapters 12–14
    ├── 05-part3.md              Part III + chapters 15–21
    ├── 06-part4.md              Part IV + chapters 22–26
    ├── 07-part5.md              Part V + chapters 27–34
    └── 08-appendices.md         appendices A–I
```

The sources are concatenated in filename order, so a new file named
`09-extra.md` is picked up automatically.

## Rebuilding the PDF

```bash
pip install -r requirements.txt     # reportlab, pygments
python3 build_pdf.py                # writes Verilog-Complete-Notes.pdf
python3 build_pdf.py -o /tmp/out.pdf
```

Requires the DejaVu fonts (Sans, Sans Mono) at
`/usr/share/fonts/truetype/dejavu/`; change `FONT_DIR` in `build_pdf.py` to
point elsewhere.

## Source conventions

The renderer understands a deliberately small markdown dialect:

| Syntax | Result |
|---|---|
| `# 7. Title` | Chapter opener on a new page, eyebrow "CHAPTER 7", TOC + bookmark |
| `# Appendix A. Title` | Appendix opener, eyebrow "APPENDIX A" |
| `## 7.1 Title` | Section; bookmark only (not in the printed TOC) |
| `###`, `####` | Sub-headings |
| `@@PART 1\|Foundations\|Blurb` | Full-page part divider with a chapter list |
| ```` ```verilog "caption" ```` | Syntax-highlighted, line-numbered, splittable code panel |
| ```` ```text ````, ```` ```tcl ```` | Same panel, no line numbers |
| `> **Note —** text` | Callout box (also `Warning`, `Gotcha`, `Rule`, `Tip`, `Definition`) |
| Pipe tables | Navy header, zebra rows, header repeat across pages |
| `@@WAVE title="…"` + spec | Timing diagram (see below) |
| `@@BLOCK title="…" spec="[a~sub] --> [b]"` | Left-to-right block diagram |
| `**bold**`, `*italic*`, `` `code` ``, `[text](url)` | Inline formatting |

Waveform spec example:

```
@@WAVE title="Clock, data and register output"
axis 0 8
clk: clk 2
d: sig 0=0 0.5=1 7=0
q: sig 0=0 1=1
```

`clk` takes a half-period implicitly (period × 2); `sig` and `bus` take
`time=value` pairs. `axis` fixes the right-hand time limit.

## Notes on the content

- Rules are cross-checked against IEEE 1364-1995/2001/2005, Sutherland's
  Verilog-2001 reference material and Cummings' SNUG papers on non-blocking
  assignment, FSM coding styles and asynchronous FIFOs. Appendix H lists the
  sources.
- Synthesis-oriented code is Verilog-2001 with ANSI ports and compiles under
  `` `default_nettype none ``. Testbench-only constructs are labelled as such.
- The PDF is generated from the markdown sources; editing the PDF directly will
  be overwritten by the next build.
