#!/usr/bin/env python3
"""
Build Verilog-Complete-Notes.pdf from the markdown sources in src/.

The renderer is deliberately small but purpose-built for a code-heavy
technical reference:

  * A4 page, generous margins, running header/footer, PDF outline + TOC
  * Verilog/SystemVerilog syntax highlighting via Pygments, drawn with a
    custom splittable ``CodeBlock`` flowable (line numbers, caption, gutter)
  * Callout boxes (Note / Warning / Gotcha / Rule / Tip / Definition)
  * Pipe tables with a navy header row and zebra striping
  * Part-divider pages, chapter eyebrow labels, bookmarks

Requires: reportlab, pygments
    pip install reportlab pygments

Usage:  python3 build_pdf.py [-o out.pdf]
"""

from __future__ import annotations

import os
import re
import sys
import copy
import argparse
from xml.sax.saxutils import escape

from pygments import lex
from pygments.lexers import get_lexer_by_name
from pygments.token import (
    Comment, Keyword, Name, Number, Operator, Punctuation,
    String, Token, Literal, Whitespace,
)

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT, TA_JUSTIFY
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as pdfcanvas
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak,
    Table, TableStyle, Flowable, KeepTogether, NextPageTemplate, HRFlowable,
    FrameBreak,
)
from reportlab.platypus.tableofcontents import TableOfContents

STATS = [("34", "CHAPTERS"), ("170+", "WORKED EXAMPLES"),
         ("80", "TABLES"), ("11", "APPENDICES")]

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "src")

# --------------------------------------------------------------------------
# Palette
# --------------------------------------------------------------------------

INK        = HexColor("#1B2A33")   # body text
INK_SOFT   = HexColor("#4A5A66")
MUTED      = HexColor("#7D8C97")
NAVY       = HexColor("#0E3B45")   # primary accent
NAVY_DARK  = HexColor("#08262D")
COPPER     = HexColor("#B4532A")   # secondary accent
RULE       = HexColor("#D7DFE4")
PAPER      = HexColor("#FCFAF5")
PANEL      = HexColor("#F2F5F6")
PANEL_ALT  = HexColor("#F7F9FA")
CODE_BG    = HexColor("#F5F7F8")
CODE_GUTTER= HexColor("#B3C0C8")

CALLOUT_COLORS = {
    "note":       (HexColor("#0E3B45"), HexColor("#EEF4F5")),
    "tip":        (HexColor("#1F6B4A"), HexColor("#EDF6F0")),
    "rule":       (HexColor("#1F4E79"), HexColor("#EDF3F9")),
    "warning":    (HexColor("#A5601A"), HexColor("#FBF2E6")),
    "gotcha":     (HexColor("#A03024"), HexColor("#FBEDEA")),
    "definition": (HexColor("#4B3F72"), HexColor("#F1EFF7")),
}

# Pygments token -> (colour, bold)
TOKEN_COLORS = {
    Comment:            ("#8598A4", False),
    Keyword:            ("#0B6E99", True),
    Keyword.Type:       ("#0B6E99", True),
    Keyword.Constant:   ("#6B4E8F", False),
    Name.Function:      ("#7A4E9E", False),
    Name.Class:         ("#7A4E9E", False),
    Name.Builtin:       ("#8A5A00", False),
    Name.Decorator:     ("#8A5A00", False),
    Name.Attribute:     ("#8A5A00", False),
    Name.Namespace:     ("#0E3B45", True),
    Name.Constant:      ("#6B4E8F", False),
    Name.Label:         ("#0E3B45", False),
    String:             ("#9A3E2E", False),
    String.Escape:      ("#B4532A", False),
    Number:             ("#6B4E8F", False),
    Operator:           ("#42535E", False),
    Punctuation:        ("#5C6B75", False),
    Literal:            ("#6B4E8F", False),
    Token.Error:        ("#A03024", True),
}
DEFAULT_TOKEN_COLOR = ("#24323C", False)

# --------------------------------------------------------------------------
# Fonts
# --------------------------------------------------------------------------

FONT_DIR = "/usr/share/fonts/truetype/dejavu"
FONTS = {
    "Body":     ("DejaVuSans.ttf", "DejaVuSans-Bold.ttf"),
    "Mono":     ("DejaVuSansMono.ttf", "DejaVuSansMono-Bold.ttf"),
}


def register_fonts() -> None:
    for family, (regular, bold) in FONTS.items():
        pdfmetrics.registerFont(TTFont(family, os.path.join(FONT_DIR, regular)))
        pdfmetrics.registerFont(TTFont(family + "-Bold", os.path.join(FONT_DIR, bold)))
        pdfmetrics.registerFontFamily(
            family, normal=family, bold=family + "-Bold",
            italic=family, boldItalic=family + "-Bold",
        )


# --------------------------------------------------------------------------
# Styles
# --------------------------------------------------------------------------

def make_styles() -> dict[str, ParagraphStyle]:
    s: dict[str, ParagraphStyle] = {}

    s["Body"] = ParagraphStyle(
        "Body", fontName="Body", fontSize=9.3, leading=14.4,
        textColor=INK, alignment=TA_JUSTIFY, spaceAfter=5.5,
        hyphenationLang="en_GB", embeddedHyphenation=1,
        uriWasteReduce=0.3,
    )
    s["BodyLeft"] = ParagraphStyle("BodyLeft", parent=s["Body"], alignment=TA_LEFT)
    s["H1"] = ParagraphStyle(
        "H1", fontName="Body-Bold", fontSize=20, leading=24,
        textColor=NAVY, spaceBefore=0, spaceAfter=3, keepWithNext=1,
    )
    s["H2"] = ParagraphStyle(
        "H2", fontName="Body-Bold", fontSize=12.4, leading=16,
        textColor=NAVY, spaceBefore=13, spaceAfter=4, keepWithNext=1,
    )
    s["H3"] = ParagraphStyle(
        "H3", fontName="Body-Bold", fontSize=10.2, leading=13.5,
        textColor=COPPER, spaceBefore=9, spaceAfter=2.5, keepWithNext=1,
    )
    s["H4"] = ParagraphStyle(
        "H4", fontName="Body-Bold", fontSize=9.4, leading=13,
        textColor=INK, spaceBefore=7, spaceAfter=1.5, keepWithNext=1,
    )
    s["Eyebrow"] = ParagraphStyle(
        "Eyebrow", fontName="Body-Bold", fontSize=7.2, leading=9,
        textColor=COPPER, spaceAfter=2,
    )
    s["Bullet"] = ParagraphStyle(
        "Bullet", parent=s["Body"], leftIndent=13, bulletIndent=2,
        spaceAfter=2.4, alignment=TA_LEFT,
    )
    s["Bullet2"] = ParagraphStyle(
        "Bullet2", parent=s["Bullet"], leftIndent=27, bulletIndent=16,
    )
    s["Caption"] = ParagraphStyle(
        "Caption", fontName="Body", fontSize=7.6, leading=10,
        textColor=MUTED, spaceBefore=2, spaceAfter=8,
    )
    s["TableText"] = ParagraphStyle(
        "TableText", fontName="Body", fontSize=8.0, leading=10.6, textColor=INK,
    )
    s["TableHead"] = ParagraphStyle(
        "TableHead", fontName="Body-Bold", fontSize=7.9, leading=10.4,
        textColor=HexColor("#FFFFFF"),
    )
    s["CalloutLabel"] = ParagraphStyle(
        "CalloutLabel", fontName="Body-Bold", fontSize=7.4, leading=9,
    )
    s["Callout"] = ParagraphStyle(
        "Callout", fontName="Body", fontSize=8.7, leading=13.2, textColor=INK,
    )
    s["PartNum"] = ParagraphStyle(
        "PartNum", fontName="Body-Bold", fontSize=64, leading=66, textColor=HexColor("#C9D6DB"),
    )
    s["PartTitle"] = ParagraphStyle(
        "PartTitle", fontName="Body-Bold", fontSize=27, leading=32, textColor=NAVY,
    )
    s["PartKicker"] = ParagraphStyle(
        "PartKicker", fontName="Body-Bold", fontSize=8, leading=10, textColor=COPPER,
    )
    s["PartBlurb"] = ParagraphStyle(
        "PartBlurb", fontName="Body", fontSize=10, leading=16, textColor=INK_SOFT,
    )
    s["TOCH1"] = ParagraphStyle(
        "TOCH1", fontName="Body-Bold", fontSize=9.3, leading=14.2, textColor=NAVY,
        spaceBefore=1.2, leftIndent=12, firstLineIndent=0,
    )
    s["TOCH2"] = ParagraphStyle(
        "TOCH2", fontName="Body", fontSize=8.5, leading=12.2, textColor=INK_SOFT,
        leftIndent=14, firstLineIndent=0,
    )
    s["TOCH0"] = ParagraphStyle(
        "TOCH0", fontName="Body-Bold", fontSize=10.2, leading=16, textColor=COPPER,
        spaceBefore=8, leftIndent=0,
    )
    return s


# --------------------------------------------------------------------------
# Inline markdown -> reportlab markup
# --------------------------------------------------------------------------

INLINE_RE = re.compile(
    r"(?P<code>`[^`]+`)"
    r"|(?P<bold>\*\*.+?\*\*)"
    r"|(?P<italic>(?<![\*\w])\*(?!\s)[^*]+?\*(?!\*))"
    r"|(?P<link>\[(?P<ltext>[^\]]+)\]\((?P<lurl>[^)]+)\))"
)

MONO_INLINE = "Mono"


def _inline(text: str, bold: bool = False, italic: bool = False) -> str:
    """Recursively convert inline markdown into reportlab XML markup."""
    # `` `x` `` is the markdown escape for a code span containing a backtick;
    # here it is only ever used to show a directive, so collapse it first.
    text = re.sub(r"``\s*`?\s*([^`\n]+?)\s*`?\s*``", r"`\1`", text)
    out: list[str] = []
    pos = 0
    for m in INLINE_RE.finditer(text):
        out.append(escape(text[pos:m.start()]))
        token = m.group(0)
        if m.group("code"):
            inner = escape(m.group("code")[1:-1])
            colour = "#8A4B1F"
            out.append(
                f'<font name="{MONO_INLINE}" size="8.2" color="{colour}">{inner}</font>'
            )
        elif m.group("bold"):
            inner = _inline(m.group("bold")[2:-2], bold=True, italic=italic)
            out.append(f"<b>{inner}</b>")
        elif m.group("italic"):
            inner = _inline(m.group("italic")[1:-1], bold=bold, italic=True)
            out.append(f"<i>{inner}</i>")
        elif m.group("link"):
            ltext = _inline(m.group("ltext"), bold=bold)
            out.append(f'<font color="#0B6E99">{ltext}</font>')
        pos = m.end()
    out.append(escape(text[pos:]))
    return "".join(out)


# --------------------------------------------------------------------------
# Pygments tokenising + line wrapping for CodeBlock
# --------------------------------------------------------------------------

def _style_for_token(ttype):
    while ttype is not None and ttype is not Token:
        if ttype in TOKEN_COLORS:
            return TOKEN_COLORS[ttype]
        ttype = ttype.parent
    return DEFAULT_TOKEN_COLOR


def highlight(code: str, lang: str) -> list[list[tuple[str, str, bool]]]:
    """Return a list of lines; each line is a list of (text, colour, bold)."""
    try:
        lexer = get_lexer_by_name(lang, stripnl=False, ensurenl=False)
    except Exception:
        lexer = get_lexer_by_name("text", stripnl=False, ensurenl=False)

    lines: list[list[tuple[str, str, bool]]] = [[]]
    for ttype, value in lex(code, lexer):
        colour, bold = _style_for_token(ttype)
        for i, part in enumerate(value.split("\n")):
            if i:
                lines.append([])
            if part:
                lines[-1].append((part, colour, bold))
    while lines and not lines[-1]:
        lines.pop()
    if not lines:
        lines = [[]]
    return lines


def _wrap_runs(runs, max_chars: int):
    """Soft-wrap a single logical line of (text, colour, bold) runs."""
    width = sum(len(t) for t, _, _ in runs)
    if width <= max_chars:
        return [runs]

    chars: list[tuple[str, str, bool]] = []
    for text, colour, bold in runs:
        for ch in text:
            chars.append((ch, colour, bold))

    out, start = [], 0
    indent = "  "
    while start < len(chars):
        limit = start + max_chars - (len(indent) if out else 0)
        if limit >= len(chars):
            out.append(_chars_to_runs(chars[start:], indent if out else ""))
            break
        # prefer a break at the last space
        cut = limit
        for j in range(limit, max(start + max_chars // 2, start), -1):
            if chars[j][0] == " ":
                cut = j
                break
        out.append(_chars_to_runs(chars[start:cut], indent if out else ""))
        start = cut + (1 if cut < len(chars) and chars[cut][0] == " " else 0)
    return out


def _chars_to_runs(chars, prefix: str):
    runs = []
    if prefix:
        runs.append((prefix, DEFAULT_TOKEN_COLOR[0], False))
    for ch, colour, bold in chars:
        if ch == "\t":
            ch = "    "
        if runs and runs[-1][1] == colour and runs[-1][2] == bold:
            runs[-1] = (runs[-1][0] + ch, colour, bold)
        else:
            runs.append((ch, colour, bold))
    return runs


class CodeBlock(Flowable):
    """Splittable, syntax-coloured code panel with optional caption."""

    FONT = "Mono"
    SIZE = 7.5
    LEADING = 10.2
    PAD_X = 9
    PAD_TOP = 7
    PAD_BOT = 7
    BAR = 2.6

    def __init__(self, lines, caption=None, lang="verilog", width=None,
                 start_line=1, number=True, max_chars=None):
        super().__init__()
        self.caption = caption
        self.lang = lang
        self.width = width
        self.number = number
        self.start_line = start_line
        self._caption_h = 15 if caption else 0
        self.char_w = pdfmetrics.stringWidth("M", self.FONT, self.SIZE)
        self.max_chars = max_chars
        self._raw_lines = lines
        self._lines: list[list[tuple[str, str, bool]]] = []
        self._wrap_done = False

    # -- layout ---------------------------------------------------------
    def _do_wrap(self):
        if self._wrap_done:
            return
        avail = self.width or 460
        self.gutter = (len(str(self.start_line + len(self._raw_lines))) + 1) * (
            self.char_w * 0.86
        ) + 4
        if self.max_chars is None:
            usable = avail - 2 * self.PAD_X - self.BAR - self.gutter
            self.max_chars = max(30, int(usable / self.char_w))
        wrapped = []
        for line in self._raw_lines:
            wrapped.extend(_wrap_runs(line, self.max_chars))
        self._lines = wrapped
        self._wrap_done = True

    def wrap(self, aw, ah):
        if self.width is None:
            self.width = aw
        self._do_wrap()
        self.height = (
            self.PAD_TOP + self.PAD_BOT + self._caption_h
            + len(self._lines) * self.LEADING
        )
        return self.width, self.height

    def split(self, aw, ah):
        if not self._wrap_done:
            self._do_wrap()
        overhead = self.PAD_TOP + self.PAD_BOT + self._caption_h
        fit = int((ah - overhead) // self.LEADING)
        if fit >= len(self._lines):
            return []
        # avoid moving a whole block for a handful of lines, and avoid
        # leaving a tiny tail on the next page
        if fit < 4 or (len(self._lines) - fit) < 4:
            return []
        head = CodeBlock(self._raw_lines, self.caption, self.lang, self.width,
                         self.start_line, self.number, self.max_chars)
        head._wrap_done = True
        head._lines = self._lines[:fit]
        head.gutter = self.gutter
        head.height = overhead + fit * self.LEADING

        tail = CodeBlock(self._raw_lines, None, self.lang, self.width,
                         self.start_line + fit, self.number, self.max_chars)
        tail._wrap_done = True
        tail._lines = self._lines[fit:]
        tail.gutter = self.gutter
        tail._caption_h = 0
        tail.height = (self.PAD_TOP + self.PAD_BOT
                       + len(self._lines[fit:]) * self.LEADING)
        return [head, tail]

    def draw(self):
        c = self.canv
        y0, y1 = 0, self.height
        c.saveState()
        c.setFillColor(CODE_BG)
        c.rect(0, 0, self.width, self.height, stroke=0, fill=1)
        c.setFillColor(NAVY)
        c.rect(0, 0, self.BAR, self.height, stroke=0, fill=1)
        c.setStrokeColor(HexColor("#E3E9EC"))
        c.setLineWidth(0.5)
        c.line(self.BAR, 0, self.BAR, self.height)
        c.setStrokeColor(HexColor("#E1E7EA"))
        c.setLineWidth(0.5)
        c.rect(0.25, 0.25, self.width - 0.5, self.height - 0.5, stroke=1, fill=0)

        y = y1 - self.PAD_TOP
        if self.caption:
            c.setFillColor(MUTED)
            c.setFont("Body-Bold", 6.8)
            c.drawString(self.PAD_X, y - 6, self.caption.upper())
            c.setFillColor(HexColor("#E3E9EC"))
            c.setLineWidth(0.4)
            c.line(self.PAD_X, y - 10.5, self.width - self.PAD_X, y - 10.5)
            y -= self._caption_h

        text_x = self.PAD_X + self.BAR + self.gutter
        for i, line in enumerate(self._lines):
            baseline = y - (i + 1) * self.LEADING + 2.4
            if self.number:
                c.setFont("Mono", 6.2)
                c.setFillColor(CODE_GUTTER)
                num = str(self.start_line + i)
                c.drawRightString(text_x - 7, baseline, num)
            x = text_x
            for text, colour, bold in line:
                c.setFont(self.FONT + ("-Bold" if bold else ""), self.SIZE)
                c.setFillColor(HexColor(colour))
                c.drawString(x, baseline, text)
                x += pdfmetrics.stringWidth(text, self.FONT, self.SIZE)
        c.restoreState()


# --------------------------------------------------------------------------
# Callout
# --------------------------------------------------------------------------

class Callout(Flowable):
    LABELS = {
        "note": "NOTE", "tip": "TIP", "rule": "RULE",
        "warning": "WARNING", "gotcha": "GOTCHA", "definition": "DEFINITION",
    }

    def __init__(self, kind, label, paras, width, styles):
        super().__init__()
        self.kind = kind
        self.label = label or self.LABELS.get(kind, kind.upper())
        self.paras = paras
        self.width = width
        self.styles = styles
        self.accent, self.fill = CALLOUT_COLORS.get(
            kind, CALLOUT_COLORS["note"])

    def wrap(self, aw, ah):
        if self.width is None:
            self.width = aw
        inner_w = self.width - 2 * 11
        self.label_para = Paragraph(self.label, ParagraphStyle(
            "cl", parent=self.styles["CalloutLabel"], textColor=self.accent))
        _, lh = self.label_para.wrap(inner_w, ah)
        self.inner_paras = []
        height = 8 + lh + 3
        for text, style_name in self.paras:
            st = ParagraphStyle("cli", parent=self.styles[style_name],
                                textColor=INK, fontSize=8.7, leading=13.0)
            p = Paragraph(_inline(text), st)
            _, ph = p.wrap(inner_w, ah)
            self.inner_paras.append(p)
            height += ph + 2
        self.height = height + 7
        return self.width, self.height

    def draw(self):
        c = self.canv
        c.saveState()
        c.setFillColor(self.fill)
        c.rect(0, 0, self.width, self.height, stroke=0, fill=1)
        c.setFillColor(self.accent)
        c.rect(0, 0, 3, self.height, stroke=0, fill=1)
        y = self.height - 8
        w, h = self.label_para.wrap(self.width - 22, self.height)
        self.label_para.drawOn(c, 11, y - h)
        y -= h + 3
        for p in self.inner_paras:
            w, h = p.wrap(self.width - 22, self.height)
            p.drawOn(c, 11, y - h)
            y -= h + 2
        c.restoreState()


class Waveform(Flowable):
    """Digital timing diagram drawn from a compact text spec.

    Spec lines (after the directive):
        axis 0 10                     optional; inferred from the tokens
        clk: clk 2                    clock with the given period
        d:   sig 0=0 2=1 4=0          levels at given times (0/1/z)
        bus: bus 0=x 3=5 6=7          multi-bit values between transitions
    """

    LABEL_W = 52
    BAND = 19

    def __init__(self, title, lines, width):
        super().__init__()
        self.title = title
        self.raw = lines
        self.width = width
        self.signals = []          # (name, kind, [(t, value)])
        self.tmax = 10
        self._parse()

    def _parse(self):
        axis = None
        for line in self.raw:
            if line.strip().startswith("axis"):
                axis = float(line.split()[-1])
        for line in self.raw:
            line = line.strip()
            if not line or line.startswith("#") or line.startswith("axis"):
                continue
            if ":" not in line:
                continue
            name, rest = line.split(":", 1)
            toks = rest.split()
            if not toks:
                continue
            kind = toks[0].lower()
            if kind == "clk":
                period = float(toks[1]) if len(toks) > 1 else 2.0
                seq, t, v = [], 0.0, 0
                limit = axis if axis is not None else 40.0
                while t <= limit:
                    seq.append((t, v))
                    t += period / 2.0
                    v = 1 - v
                seq.append((min(t, limit), 1 - v))
                self.signals.append((name.strip(), "clk", seq))
            else:
                seq = []
                for tok in toks[1:]:
                    if "=" not in tok:
                        continue
                    ts, vs = tok.split("=", 1)
                    seq.append((float(ts), vs.strip()))
                if seq:
                    self.signals.append((name.strip(), kind, sorted(seq)))

        end = axis if axis is not None else max(
            [s[-1][0] for _, _, s in self.signals] + [8.0])
        self.tmax = max(2.0, end)

    def wrap(self, aw, ah):
        if self.width is None:
            self.width = aw
        self.height = 22 + len(self.signals) * self.BAND + 16
        return self.width, self.height

    def _x(self, t):
        tw = self.width - self.LABEL_W - 12
        return self.LABEL_W + 6 + (min(t, self.tmax) / self.tmax) * tw

    def _y(self, idx, level):
        top = self.height - 20 - idx * self.BAND
        if level in (1, "1"):
            return top - 4
        if level == "z":
            return top - self.BAND / 2 + 1
        return top - self.BAND + 5

    def draw(self):
        c = self.canv
        c.saveState()

        c.setFillColor(HexColor("#FBFCFC"))
        c.rect(0, 0, self.width, self.height, stroke=0, fill=1)
        c.setStrokeColor(HexColor("#E3E9EC"))
        c.setLineWidth(0.5)
        c.rect(0, 0, self.width, self.height, stroke=1, fill=0)

        if self.title:
            c.setFillColor(MUTED)
            c.setFont("Body-Bold", 6.8)
            c.drawString(9, self.height - 12, self.title.upper())

        # grid + time labels
        step = 1 if self.tmax <= 14 else (2 if self.tmax <= 28 else 5)
        t = 0.0
        while t <= self.tmax + 0.001:
            x = self._x(t)
            c.setStrokeColor(HexColor("#E9EEF1"))
            c.setLineWidth(0.35)
            c.line(x, 14, x, self.height - 16)
            c.setFillColor(MUTED)
            c.setFont("Mono", 5.6)
            c.drawCentredString(x, 5, f"{t:g}")
            t += step

        for idx, (name, kind, seq) in enumerate(self.signals):
            c.setFillColor(INK)
            c.setFont("Mono", 7)
            c.drawRightString(self.LABEL_W - 2,
                              self.height - 20 - idx * self.BAND - 9, name)

            if kind == "clk":
                c.setStrokeColor(NAVY)
                c.setLineWidth(1.05)
                for i, (t0, v) in enumerate(seq):
                    if t0 > self.tmax:
                        break
                    t1 = min(seq[i + 1][0] if i + 1 < len(seq) else self.tmax,
                             self.tmax)
                    y = self._y(idx, v)
                    c.line(self._x(t0), y, self._x(t1), y)
                    if i + 1 < len(seq):
                        c.line(self._x(t1), y, self._x(t1), self._y(idx, 1 - v))

            elif kind == "bus":
                base = self.height - 20 - idx * self.BAND - self.BAND / 2 + 1
                half = 4.4
                dx = 2.2
                for i, (t0, v) in enumerate(seq):
                    t1 = min(seq[i + 1][0] if i + 1 < len(seq) else self.tmax,
                             self.tmax)
                    x0, x1 = self._x(t0), self._x(t1)
                    c.setStrokeColor(HexColor("#5C6B75"))
                    c.setFillColor(HexColor("#F2F5F6"))
                    c.setLineWidth(0.9)
                    p = c.beginPath()
                    p.moveTo(x0, base)
                    p.lineTo(x0 + dx, base + half)
                    p.lineTo(x1 - dx, base + half)
                    p.lineTo(x1, base)
                    p.lineTo(x1 - dx, base - half)
                    p.lineTo(x0 + dx, base - half)
                    p.close()
                    c.drawPath(p, stroke=1, fill=1)
                    c.setFillColor(INK)
                    c.setFont("Mono", 5.8)
                    label = str(v)
                    if re.fullmatch(r"-?\d+", label):
                        n = int(label)
                        label = f"{n:X}" if n > 9 else str(n)
                    c.drawCentredString((x0 + x1) / 2, base - 2, label)

            else:
                c.setStrokeColor(NAVY)
                c.setLineWidth(1.05)
                for i, (t0, v) in enumerate(seq):
                    if t0 > self.tmax:
                        break
                    t1 = min(seq[i + 1][0] if i + 1 < len(seq) else self.tmax,
                             self.tmax)
                    y = self._y(idx, v)
                    if v == "z":
                        c.setDash(2.2, 2.2)
                    else:
                        c.setDash()
                    c.line(self._x(t0), y, self._x(t1), y)
                    if i + 1 < len(seq) and t1 < self.tmax + 0.001:
                        nxt = seq[i + 1][1]
                        c.setDash()
                        y2 = self._y(idx, nxt)
                        c.line(self._x(t1), y, self._x(t1), y2)
                c.setDash()

        c.setStrokeColor(HexColor("#CFD9DE"))
        c.setLineWidth(0.5)
        c.line(self.LABEL_W, 14, self.width - 6, 14)
        c.restoreState()


class BlockChain(Flowable):
    """A left-to-right chain of boxes joined by arrows."""

    BOX_H = 30

    def __init__(self, title, spec, width):
        super().__init__()
        self.title = title
        self.width = width
        self.nodes = self._parse(spec)
        self.height = self.BOX_H + 34

    @staticmethod
    def _parse(spec):
        nodes = []
        for part in re.split(r"-->", spec):
            part = part.strip()
            if not part:
                continue
            m = re.match(r"^\[([^\]]+)\]$", part)
            if m:
                inner = m.group(1)
                if "~" in inner:
                    main, sub = inner.split("~", 1)
                else:
                    main, sub = inner, ""
                nodes.append(("box", main.strip(), sub.strip()))
            elif part.startswith("(") and part.endswith(")"):
                nodes.append(("text", part[1:-1].strip(), ""))
            else:
                nodes.append(("text", part, ""))
        return nodes

    def wrap(self, aw, ah):
        if self.width is None:
            self.width = aw
        return self.width, self.height

    def draw(self):
        c = self.canv
        c.saveState()
        c.setFillColor(HexColor("#FBFCFC"))
        c.rect(0, 0, self.width, self.height, stroke=0, fill=1)
        c.setStrokeColor(HexColor("#E3E9EC"))
        c.setLineWidth(0.5)
        c.rect(0, 0, self.width, self.height, stroke=1, fill=0)
        if self.title:
            c.setFillColor(MUTED)
            c.setFont("Body-Bold", 6.8)
            c.drawString(8, self.height - 11, self.title.upper())

        n = len(self.nodes)
        gap = 20
        box_w = min(96, (self.width - 24 - gap * (n - 1)) / max(1, n))
        total = n * box_w + (n - 1) * gap
        x = (self.width - total) / 2
        y = 15
        for i, (kind, main, sub) in enumerate(self.nodes):
            if kind == "box":
                c.setFillColor(HexColor("#FFFFFF"))
                c.setStrokeColor(NAVY)
                c.setLineWidth(0.9)
                c.roundRect(x, y, box_w, self.BOX_H, 3, stroke=1, fill=1)
                c.setFillColor(INK)
                c.setFont("Mono", 7)
                c.drawCentredString(x + box_w / 2, y + self.BOX_H / 2 + (3 if sub else -2.5), main)
                if sub:
                    c.setFillColor(MUTED)
                    c.setFont("Mono", 5.6)
                    c.drawCentredString(x + box_w / 2, y + 6, sub)
            else:
                c.setFillColor(INK_SOFT)
                c.setFont("Mono", 7)
                c.drawCentredString(x + box_w / 2, y + self.BOX_H / 2 - 2.5, main)
            if i < n - 1:
                x0 = x + box_w
                x1 = x + box_w + gap
                c.setStrokeColor(COPPER)
                c.setLineWidth(1)
                c.line(x0 + 2, y + self.BOX_H / 2, x1 - 5, y + self.BOX_H / 2)
                p = c.beginPath()
                p.moveTo(x1 - 5, y + self.BOX_H / 2 + 3.2)
                p.lineTo(x1 - 1, y + self.BOX_H / 2)
                p.lineTo(x1 - 5, y + self.BOX_H / 2 - 3.2)
                p.close()
                c.setFillColor(COPPER)
                c.drawPath(p, stroke=0, fill=1)
            x += box_w + gap
        c.restoreState()


PAGES: dict[int, int] = {}


def roman(n: int) -> str:
    vals = [(10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
    out = ""
    for v, sym in vals:
        while n >= v:
            out += sym
            n -= v
    return out


class PartDivider(Flowable):
    """Full-page opening page for a part."""

    def __init__(self, number, title, blurb, width, height, chapters, styles):
        super().__init__()
        self.number = number
        self.title = title
        self.blurb = blurb
        self.width = width
        self.height = height
        self.chapters = chapters          # [(num, title)]
        self.styles = styles

    def wrap(self, aw, ah):
        return self.width, self.height

    def draw(self):
        c = self.canv
        w, h = self.width, self.height
        c.saveState()

        c.setFillColor(HexColor("#EDF2F3"))
        c.rect(0, h - 132, w, 132, stroke=0, fill=1)
        c.setFillColor(COPPER)
        c.rect(0, h - 132, 3, 132, stroke=0, fill=1)

        c.setFillColor(COPPER)
        c.setFont("Body-Bold", 7.6)
        c.drawString(16, h - 40, "P A R T   " + "  ".join(roman(self.number)))
        c.setFillColor(HexColor("#B9C8CE"))
        c.setFont("Body-Bold", 84)
        c.drawRightString(w - 4, h - 108, f"{self.number:02d}")

        c.setFillColor(NAVY)
        c.setFont("Body-Bold", 26)
        c.drawString(16, h - 186, self.title)

        c.setStrokeColor(COPPER)
        c.setLineWidth(1.2)
        c.line(16, h - 200, 62, h - 200)

        y = h - 226
        para = Paragraph(_inline(self.blurb), self.styles["PartBlurb"])
        pw, ph = para.wrap(w * 0.74, 200)
        para.drawOn(c, 16, y - ph)
        y -= ph + 26

        if self.chapters:
            c.setFillColor(MUTED)
            c.setFont("Body-Bold", 7.2)
            c.drawString(16, y, "I N   T H I S   P A R T")
            y -= 8
            c.setStrokeColor(RULE)
            c.setLineWidth(0.5)
            c.line(16, y, w - 4, y)
            y -= 16
            for num, chap in self.chapters:
                page = PAGES.get(num)
                c.setFillColor(COPPER)
                c.setFont("Mono-Bold", 9)
                c.drawString(16, y, f"{num:02d}")
                c.setFillColor(INK)
                c.setFont("Body", 10)
                c.drawString(36, y, re.sub(r"^\d+\.\s*", "", chap))
                if page:
                    c.setFillColor(MUTED)
                    c.setFont("Mono", 8.5)
                    c.drawRightString(w - 4, y, str(page))
                y -= 19

        c.setFillColor(HexColor("#C3CFD4"))
        c.setFont("Mono", 7)
        c.drawString(16, 4, f"PART {roman(self.number)}")
        c.restoreState()


# --------------------------------------------------------------------------
# Markdown parser
# --------------------------------------------------------------------------

class MarkdownRenderer:
    def __init__(self, styles, doc_width, doc_height):
        self.s = styles
        self.width = doc_width
        self.height = doc_height
        self.chapters = []          # (num, title, label)
        self.story = []
        self._pending_part = None
        self.page_map = {}

    # -- helpers --------------------------------------------------------
    @staticmethod
    def _split_row(line: str) -> list[str]:
        line = line.strip()
        if line.startswith("|"):
            line = line[1:]
        if line.endswith("|"):
            line = line[:-1]
        cells, buf, in_code = [], [], False
        for ch in line:
            if ch == "`":
                in_code = not in_code
            if ch == "|" and not in_code:
                cells.append("".join(buf).strip())
                buf = []
            else:
                buf.append(ch)
        cells.append("".join(buf).strip())
        return cells

    @staticmethod
    def _gap(h, keep=False):
        """A vertical gap that can be glued to the following flowable."""
        sp = Spacer(1, h)
        if keep:
            sp.keepWithNext = 1
        return sp

    def _make_table(self, header, rows):
        ncols = len(header)
        body_rows = []
        for r in rows:
            r = (r + [""] * ncols)[:ncols]
            body_rows.append(r)

        # column widths: minimum = widest single word, desired = widest cell,
        # then water-fill the remaining space in proportion to the shortfall.
        def cell_width(txt, bold=False):
            plain = re.sub(r"[`*]", "", txt)
            return pdfmetrics.stringWidth(plain,
                                          "Body-Bold" if bold else "Body",
                                          7.9 if bold else 8.0)

        def words(txt):
            return re.split(r"[\s/]+", re.sub(r"[`*]", "", txt)) or [""]

        mins, desired = [], []
        for i in range(ncols):
            # header cells are set bold and can be wider than body text, so
            # measure the two separately or a header word wraps mid-word
            longest_word = max(cell_width(w, bold=True) for w in words(header[i]))
            longest_cell = cell_width(header[i], bold=True)
            for r in body_rows:
                c = r[i]
                longest_cell = max(longest_cell, cell_width(c))
                for word in words(c):
                    longest_word = max(longest_word, cell_width(word))
            mins.append(longest_word + 15)
            desired.append(min(longest_cell + 14, self.width * 0.62))

        pad = 2.0
        avail = self.width - pad * (ncols - 1)
        if sum(mins) > avail:
            scale = avail / sum(mins)
            widths = [w * scale for w in mins]
        else:
            deficit = [max(0.0, d - m) for d, m in zip(desired, mins)]
            extra = avail - sum(mins)
            total_deficit = sum(deficit) or 1.0
            widths = [m + extra * d / total_deficit
                      for m, d in zip(mins, deficit)]

        data = [[Paragraph(_inline(h), self.s["TableHead"]) for h in header]]
        for r in body_rows:
            data.append([Paragraph(_inline(c), self.s["TableText"]) for c in r])

        t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
        style = [
            ("BACKGROUND", (0, 0), (-1, 0), NAVY),
            ("TEXTCOLOR", (0, 0), (-1, 0), HexColor("#FFFFFF")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5),
            ("LINEBELOW", (0, 0), (-1, -1), 0.4, HexColor("#DCE3E7")),
            ("BOX", (0, 0), (-1, -1), 0.4, HexColor("#DCE3E7")),
        ]
        for i in range(1, len(data)):
            if i % 2 == 0:
                style.append(("BACKGROUND", (0, i), (-1, i), PANEL_ALT))
        t.setStyle(TableStyle(style))
        return t

    def _make_callout(self, kind, label, paragraphs):
        # guard against a callout taller than the frame
        chunks, cur = [], []
        for text, style in paragraphs:
            cur.append((text, style))
        if cur:
            chunks.append(cur)
        out = []
        for i, chunk in enumerate(chunks):
            out.append(Callout(kind, label if i == 0 else (label + " (CONT.)"),
                               chunk, self.width, self.s))
            out.append(Spacer(1, 7))
        return out

    # -- main -----------------------------------------------------------
    def parse(self, text: str):
        lines = text.split("\n")
        i = 0
        in_list = 0
        para_buf: list[str] = []
        chapter_num = 0

        def flush_para():
            nonlocal para_buf
            if para_buf:
                joined = " ".join(x.strip() for x in para_buf)
                self.story.append(Paragraph(_inline(joined), self.s["Body"]))
                para_buf = []

        while i < len(lines):
            raw = lines[i]
            line = raw.rstrip()
            stripped = line.strip()

            # blank
            if not stripped:
                flush_para()
                in_list = 0
                i += 1
                continue

            # figures
            if stripped.startswith("@@WAVE") or stripped.startswith("@@BLOCK"):
                flush_para()
                in_list = 0
                kind = stripped.split()[0]
                m_t = re.search(r'title="([^"]*)"', stripped)
                title = m_t.group(1) if m_t else ""
                body = []
                i += 1
                while i < len(lines) and lines[i].strip() and \
                        not lines[i].strip().startswith("@@"):
                    body.append(lines[i].strip())
                    i += 1
                if kind == "@@WAVE":
                    fig = Waveform(title, body, self.width)
                else:
                    spec = " ".join(body)
                    m_s = re.search(r'spec="([^"]*)"', stripped)
                    if m_s:
                        spec = m_s.group(1)
                    fig = BlockChain(title, spec, self.width)
                self.story.append(Spacer(1, 3))
                self.story.append(fig)
                self.story.append(Spacer(1, 10))
                continue

            # part divider
            if stripped.startswith("@@PART"):
                flush_para()
                payload = stripped[len("@@PART"):].strip()
                num, title, blurb = [p.strip() for p in payload.split("|", 2)]
                self.story.append(NextPageTemplate("part"))
                if not (self.story and isinstance(self.story[-1], PageBreak)):
                    self.story.append(PageBreak())
                self.story.append(PartDivider(
                    int(num), title, blurb, self.width, self.height,
                    [], self.s))
                self._pending_part = (int(num), title)
                self.story.append(NextPageTemplate("body"))
                self.story.append(PageBreak())
                i += 1
                continue

            # fenced code
            if stripped.startswith("```"):
                flush_para()
                in_list = 0
                info = stripped[3:].strip()
                lang = info.split()[0] if info else "text"
                caption = info[len(lang):].strip() or None
                if caption:
                    caption = caption.strip('"').strip("'")
                buf = []
                i += 1
                while i < len(lines) and not lines[i].strip().startswith("```"):
                    buf.append(lines[i].rstrip())
                    i += 1
                i += 1
                code = "\n".join(buf).replace("\t", "    ")
                highlight_lines = highlight(code, lang)
                block = CodeBlock(
                    highlight_lines, caption=caption, lang=lang,
                    width=self.width, number=lang not in ("text", "bash", "plain"),
                )
                self.story.append(Spacer(1, 3))
                self.story.append(block)
                self.story.append(Spacer(1, 9))
                continue

            # headings
            m = re.match(r"^(#{1,4})\s+(.*)$", stripped)
            if m:
                flush_para()
                in_list = 0
                level = len(m.group(1))
                title = m.group(2).strip()
                self._emit_heading(level, title)
                i += 1
                continue

            # horizontal rule
            if re.match(r"^-{3,}$", stripped) or re.match(r"^\*{3,}$", stripped):
                flush_para()
                in_list = 0
                self.story.append(Spacer(1, 4))
                self.story.append(HRFlowable(
                    width="100%", thickness=0.6, color=RULE,
                    spaceBefore=0, spaceAfter=8))
                i += 1
                continue

            # table
            if stripped.startswith("|") and i + 1 < len(lines) and \
                    re.match(r"^\|?[\s:|-]+\|", lines[i + 1].strip()):
                flush_para()
                in_list = 0
                header = self._split_row(stripped)
                i += 2
                rows = []
                while i < len(lines) and lines[i].strip().startswith("|"):
                    rows.append(self._split_row(lines[i]))
                    i += 1
                self.story.append(Spacer(1, 2))
                self.story.append(self._make_table(header, rows))
                self.story.append(Spacer(1, 10))
                continue

            # blockquote -> callout
            if stripped.startswith(">"):
                flush_para()
                in_list = 0
                buf = []
                while i < len(lines) and lines[i].strip().startswith(">"):
                    buf.append(re.sub(r"^>\s?", "", lines[i].strip()))
                    i += 1
                paras = []
                cur = []
                for b in buf:
                    if not b.strip():
                        if cur:
                            paras.append(" ".join(cur))
                            cur = []
                    else:
                        cur.append(b.strip())
                if cur:
                    paras.append(" ".join(cur))

                kind, label = "note", None
                if paras:
                    first = paras[0]
                    m2 = re.match(r"^\*\*(.+?)\*\*\s*[—:-]?\s*(.*)$", first)
                    if m2:
                        lab = m2.group(1).strip().rstrip(":").lower()
                        rest = m2.group(2).strip()
                        label = re.sub(r"[\s—:–-]+$", "", m2.group(1)).upper()
                        for key in CALLOUT_COLORS:
                            if lab.startswith(key) or key.startswith(lab.split()[0]):
                                kind = key
                                break
                        else:
                            kind = "note"
                        paras = ([rest] if rest else []) + paras[1:]
                body = [(p, "Callout") for p in paras if p.strip()]
                if body:
                    self.story.append(Spacer(1, 2))
                    self.story.extend(self._make_callout(kind, label, body))
                continue

            # lists
            m = re.match(r"^(\s*)([-*+]|\d+[.)])\s+(.*)$", line)
            if m:
                flush_para()
                indent = len(m.group(1))
                marker = m.group(2)
                text_item = m.group(3)
                level = 1 if indent < 2 else 2
                style = self.s["Bullet"] if level == 1 else self.s["Bullet2"]
                if marker[0].isdigit():
                    bullet = marker
                else:
                    bullet = "•" if level == 1 else "–"
                cont = []
                # continuation lines that are indented
                j = i + 1
                while j < len(lines):
                    nxt = lines[j]
                    if not nxt.strip():
                        break
                    if re.match(r"^\s{2,}\S", nxt) and not re.match(
                            r"^(\s*)([-*+]|\d+[.)])\s+", nxt):
                        cont.append(nxt.strip())
                        j += 1
                    else:
                        break
                full = " ".join([text_item] + cont)
                self.story.append(Paragraph(
                    _inline(full), style, bulletText=bullet))
                in_list = 1
                i = j
                continue

            # paragraph text
            para_buf.append(line)
            i += 1

        flush_para()
        return self.story

    def _emit_heading(self, level, title):
        if level == 1:
            if not (self.story and isinstance(self.story[-1], PageBreak)):
                self.story.append(PageBreak())

            m_app = re.match(r"^Appendix\s+([A-Z])\.\s*(.*)$", title)
            if m_app:
                letter, name = m_app.group(1), m_app.group(2)
                self.story.append(Paragraph(f"APPENDIX {letter}", self.s["Eyebrow"]))
                h = Paragraph(_inline(name), self.s["H1"])
                h._toc_label = f"Appendix {letter}  ·  {name}"
                h._chapter_num = 0
                h._is_h1 = True
                h._is_appendix = True
                self.story.append(h)
                self.story.append(HRFlowable(
                    width="100%", thickness=1.1, color=COPPER,
                    spaceBefore=1, spaceAfter=9))
                return

            m = re.match(r"^(\d+)\.\s*(.*)$", title)
            if m:
                num = int(m.group(1))
                name = m.group(2)
                eyebrow = f"CHAPTER {num}"
                self.page_map[num] = name
                self.story.append(Paragraph(eyebrow, self.s["Eyebrow"]))
                h = Paragraph(_inline(name), self.s["H1"])
                h._toc_label = f"{num}. {name}"
                h._chapter_num = num
            else:
                name = title
                eyebrow = "FRONT MATTER"
                self.story.append(Paragraph(eyebrow, self.s["Eyebrow"]))
                h = Paragraph(_inline(name), self.s["H1"])
                h._toc_label = name
                h._chapter_num = 0
            h._is_h1 = True
            self.story.append(h)
            self.story.append(HRFlowable(
                width="100%", thickness=1.1, color=COPPER,
                spaceBefore=1, spaceAfter=9))
        elif level == 2:
            h = Paragraph(_inline(title), self.s["H2"])
            h._is_h2 = True
            h._toc_label = title
            self.story.append(h)
        elif level == 3:
            self.story.append(Paragraph(_inline(title), self.s["H3"]))
        else:
            self.story.append(Paragraph(_inline(title), self.s["H4"]))


# --------------------------------------------------------------------------
# Document template
# --------------------------------------------------------------------------

class Doc(BaseDocTemplate):
    # ---- orphan-heading control -------------------------------------------
    # reportlab glues [heading, next] with a KeepTogether, which pushes a whole
    # table or code block to the next page and leaves a big gap. Better rule:
    # if a heading is about to land where neither a table header row nor the
    # first lines of a code block can follow it, break the frame first.

    def handle_keepWithNext(self, flowables):
        if not flowables:
            return
        head = flowables[0]
        if not getattr(head, "getKeepWithNext", lambda: 0)():
            return
        target = None
        for f in flowables[1:4]:
            if isinstance(f, Spacer):
                continue
            target = f
            break
        if isinstance(target, (Table, CodeBlock, Waveform, BlockChain)):
            avail = self.frame._y - self.frame._y1
            try:
                _, hh = head.wrap(self.frame._aW, avail)
            except Exception:
                hh = 18.0
            # a table needs a header row plus one body row; a code block can
            # split per line, so it needs less room to look intentional
            need = 46.0 if isinstance(target, Table) else 30.0
            if avail < hh + need:
                flowables.insert(0, FrameBreak())
            return
        BaseDocTemplate.handle_keepWithNext(self, flowables)

    def __init__(self, filename, **kw):
        super().__init__(filename, **kw)
        self.styles = make_styles()
        self.current_chapter = ""
        self.current_part = ""
        self.chapter_pages = {}
        self.part_pages = {}
        self._olast = -1

    def beforeDocument(self):
        # called at the start of every build pass
        self.outline_entries = []
        self.current_chapter = ""

    def _outline(self, kind, label):
        """Record a bookmark; the PDF outline is written after the build."""
        self.outline_entries.append((kind, label, self.page))

    def afterFlowable(self, flowable):
        if isinstance(flowable, PartDivider):
            label = f"PART {roman(flowable.number)}  ·  {flowable.title}"
            key = f"part{flowable.number}"
            self.canv.bookmarkPage(key)
            self._outline("part", label)
            self.notify("TOCEntry", (0, label, self.page, key))
            return

        if isinstance(flowable, Paragraph):
            if getattr(flowable, "_is_h1", False):
                label = getattr(flowable, "_toc_label", flowable.getPlainText())
                num = getattr(flowable, "_chapter_num", 0)
                key = f"ch{len(self.chapter_pages)}"
                if num:
                    self.chapter_pages[num] = self.page
                    PAGES[num] = self.page
                self.canv.bookmarkPage(key)
                self._outline("appendix" if getattr(flowable, "_is_appendix", False)
                              else "h1", label)
                self.notify("TOCEntry", (1, label, self.page, key))
                self.current_chapter = label
            elif getattr(flowable, "_is_h2", False):
                label = getattr(flowable, "_toc_label", flowable.getPlainText())
                key = f"sec{abs(hash(label)) % 100000}"
                self.canv.bookmarkPage(key)
                self._outline("h2", label)


def page_body(canv, doc):
    """Header + footer for content pages."""
    canv.saveState()
    W, H = A4

    # header rule
    canv.setStrokeColor(RULE)
    canv.setLineWidth(0.5)
    canv.line(20 * mm, H - 16 * mm, W - 20 * mm, H - 16 * mm)
    canv.setFont("Body-Bold", 7)
    canv.setFillColor(NAVY)
    canv.drawString(20 * mm, H - 14.2 * mm, "VERILOG HDL")
    canv.setFillColor(COPPER)
    canv.drawString(20 * mm + pdfmetrics.stringWidth("VERILOG HDL", "Body-Bold", 7) + 5,
                    H - 14.2 * mm, "·")
    canv.setFillColor(MUTED)
    canv.setFont("Body", 7)
    canv.drawString(20 * mm + pdfmetrics.stringWidth("VERILOG HDL", "Body-Bold", 7) + 12,
                    H - 14.2 * mm, "Complete Concept Notes")

    chapter = getattr(doc, "current_chapter", "")
    if chapter:
        canv.setFillColor(MUTED)
        canv.setFont("Body", 7)
        text = chapter
        while pdfmetrics.stringWidth(text, "Body", 7) > 78 * mm and len(text) > 4:
            text = text[:-2]
        if text != chapter:
            text = text.rstrip(" .") + "…"
        canv.drawRightString(W - 20 * mm, H - 14.2 * mm, text)

    # footer
    canv.setStrokeColor(RULE)
    canv.line(20 * mm, 14 * mm, W - 20 * mm, 14 * mm)
    canv.setFont("Body", 7)
    canv.setFillColor(MUTED)
    canv.drawString(20 * mm, 10 * mm,
                    "Verilog HDL — Complete Concept Notes  ·  Edition 1.0")
    num = canv.getPageNumber()
    canv.setFont("Body-Bold", 8.4)
    canv.setFillColor(NAVY)
    canv.drawRightString(W - 20 * mm, 9.6 * mm, str(num))
    canv.restoreState()


def page_part(canv, doc):
    """Furniture for a part-divider page: no running chapter label."""
    canv.saveState()
    W, H = A4
    canv.setStrokeColor(RULE)
    canv.setLineWidth(0.5)
    canv.line(20 * mm, H - 16 * mm, W - 20 * mm, H - 16 * mm)
    canv.setFont("Body-Bold", 7)
    canv.setFillColor(NAVY)
    canv.drawString(20 * mm, H - 14.2 * mm, "VERILOG HDL")
    canv.setFillColor(COPPER)
    canv.drawString(20 * mm + pdfmetrics.stringWidth("VERILOG HDL", "Body-Bold", 7) + 5,
                    H - 14.2 * mm, "·")
    canv.setFillColor(MUTED)
    canv.setFont("Body", 7)
    canv.drawString(20 * mm + pdfmetrics.stringWidth("VERILOG HDL", "Body-Bold", 7) + 12,
                    H - 14.2 * mm, "Complete Concept Notes")

    canv.setStrokeColor(RULE)
    canv.line(20 * mm, 14 * mm, W - 20 * mm, 14 * mm)
    canv.setFont("Body", 7)
    canv.setFillColor(MUTED)
    canv.drawString(20 * mm, 10 * mm,
                    "Verilog HDL — Complete Concept Notes  ·  Edition 1.0")
    canv.setFont("Body-Bold", 8.4)
    canv.setFillColor(NAVY)
    canv.drawRightString(W - 20 * mm, 9.6 * mm, str(canv.getPageNumber()))
    canv.restoreState()


def page_plain(canv, doc):
    canv.saveState()
    canv.setFillColor(PAPER)
    canv.rect(0, 0, A4[0], A4[1], stroke=0, fill=1)
    canv.restoreState()


def draw_cover(canv, doc):
    W, H = A4
    M = 20 * mm
    canv.saveState()

    canv.setFillColor(PAPER)
    canv.rect(0, 0, W, H, stroke=0, fill=1)

    band_h = 160 * mm
    band_y = H - band_h
    canv.setFillColor(NAVY)
    canv.rect(0, band_y, W, band_h, stroke=0, fill=1)

    # architectural hairlines on the right-hand side
    canv.setStrokeColor(HexColor("#1B4C57"))
    canv.setLineWidth(0.6)
    x = 112 * mm
    k = 0
    while x < W - 8 * mm:
        canv.line(x, band_y, x, H - 12 * mm)
        x += 5.5 * mm
        k += 1

    # bottom edge of the band
    canv.setStrokeColor(COPPER)
    canv.setLineWidth(1.4)
    canv.line(M, band_y, W - M, band_y)

    canv.setFillColor(HexColor("#8FB3BC"))
    canv.setFont("Body-Bold", 7.2)
    canv.drawString(M, H - 27 * mm, "A R E N A   N O T E S")

    canv.setFillColor(HexColor("#FFFFFF"))
    canv.setFont("Body-Bold", 44)
    canv.drawString(M - 1.5, H - 57 * mm, "VERILOG HDL")

    canv.setFillColor(HexColor("#E0A886"))
    canv.setFont("Body-Bold", 17)
    canv.drawString(M, H - 71 * mm, "The Complete Concept Notes")

    canv.setFillColor(HexColor("#C6DADE"))
    canv.setFont("Body", 10)
    canv.drawString(M, H - 86 * mm,
                    "Language rules, modeling styles, design patterns and verification, with")
    canv.drawString(M, H - 93 * mm,
                    f"{STATS[1][0]} worked examples in synthesizable Verilog and testbench code.")

    # code fragment, bottom-left of the band
    canv.setFillColor(HexColor("#B4532A"))
    canv.rect(M, band_y + 12 * mm, 2, 33 * mm, stroke=0, fill=1)
    canv.setFont("Mono", 8.2)
    snippet = [
        "module counter4 (",
        "    input  wire       clk, rst_n, en,",
        "    output reg  [3:0] count",
        ");",
        "    always @(posedge clk or negedge rst_n)",
        "        if (!rst_n)  count <= 4'd0;",
        "        else if (en) count <= count + 4'd1;",
        "endmodule",
    ]
    for i, line in enumerate(snippet):
        canv.setFillColor(HexColor("#8FB3BC") if i in (0, 7) else HexColor("#6E949D"))
        canv.drawString(M + 8, band_y + 40 * mm - i * 3.6 * mm, line)

    # ---- lower half -------------------------------------------------
    y = band_y - 10 * mm
    canv.setFillColor(COPPER)
    canv.setFont("Body-Bold", 7.4)
    canv.drawString(M, y, "I N S I D E")

    parts = [
        ("I", "Foundations", "Language, modules, data types, expressions"),
        ("II", "Modeling", "Dataflow, procedural, tasks, timing, gate level"),
        ("III", "Design patterns", "Combinational, sequential, FSM, FIFO, CDC"),
        ("IV", "Verification", "Testbenches, checking, debug, coverage"),
        ("V", "Practice", "Synthesis, timing, lint, standards"),
    ]
    y -= 10 * mm
    for numeral, name, desc in parts:
        canv.setFillColor(COPPER)
        canv.setFont("Body-Bold", 10.5)
        canv.drawString(M, y, numeral)
        canv.setFillColor(INK)
        canv.setFont("Body-Bold", 12)
        canv.drawString(M + 10 * mm, y, name)
        canv.setFillColor(MUTED)
        canv.setFont("Body", 8.7)
        canv.drawString(M + 52 * mm, y + 0.6, desc)
        canv.setStrokeColor(RULE)
        canv.setLineWidth(0.5)
        canv.line(M, y - 5 * mm, W - M, y - 5 * mm)
        y -= 10.6 * mm

    # stat row
    stats = STATS
    sx = M
    for value, label in stats:
        canv.setStrokeColor(HexColor("#E2E8EB"))
        canv.setLineWidth(3)
        canv.line(sx, 55 * mm, sx + 27 * mm, 55 * mm)
        canv.setFillColor(NAVY)
        canv.setFont("Body-Bold", 13)
        canv.drawString(sx, 46.5 * mm, value)
        canv.setFillColor(MUTED)
        canv.setFont("Body-Bold", 6.4)
        canv.drawString(sx, 42.5 * mm, label)
        sx += 34 * mm

    canv.setStrokeColor(NAVY)
    canv.setLineWidth(1.4)
    canv.line(M, 33 * mm, W - M, 33 * mm)
    canv.setFillColor(NAVY)
    canv.setFont("Body-Bold", 8)
    canv.drawString(M, 27 * mm, "Edition 1.0")
    canv.setFillColor(MUTED)
    canv.setFont("Body", 8)
    canv.drawString(M, 21.5 * mm,
                    "Aligned with IEEE 1364-1995 / 1364-2001 / 1364-2005 and IEEE 1800 SystemVerilog")
    canv.drawRightString(W - M, 21.5 * mm, "December 2026")
    canv.restoreState()


# --------------------------------------------------------------------------
# TOC page
# --------------------------------------------------------------------------

def make_toc(styles):
    toc = TableOfContents()
    toc.levelStyles = [styles["TOCH0"], styles["TOCH1"], styles["TOCH2"]]
    toc.dotsMinLevel = 1
    return toc


def page_toc(canv, doc):
    """TOC pages: same furniture, but no running chapter label."""
    saved = getattr(doc, "current_chapter", "")
    doc.current_chapter = ""
    page_body(canv, doc)
    doc.current_chapter = saved


# --------------------------------------------------------------------------
# Build
# --------------------------------------------------------------------------

def collect_sources(src_dir: str) -> list[str]:
    files = sorted(f for f in os.listdir(src_dir) if f.endswith(".md"))
    return [os.path.join(src_dir, f) for f in files]


def build(out_path: str):
    register_fonts()
    styles = make_styles()

    doc = Doc(
        out_path, pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm,
        topMargin=21 * mm, bottomMargin=17 * mm,
        title="Verilog HDL — The Complete Concept Notes",
        author="Arena Notes",
        subject="Verilog HDL reference with worked examples",
        creator="verilog-notes/build_pdf.py",
    )

    W, H = A4
    frame = Frame(20 * mm, 17 * mm, W - 40 * mm, H - 38 * mm, id="body",
                  leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)

    doc.addPageTemplates([
        PageTemplate(id="cover", frames=[frame], onPage=draw_cover),
        PageTemplate(id="plain", frames=[frame], onPage=page_plain),
        PageTemplate(id="toc", frames=[frame], onPage=page_plain,
                     onPageEnd=page_toc),
        PageTemplate(id="part", frames=[frame], onPageEnd=page_part),
        PageTemplate(id="body", frames=[frame], onPageEnd=page_body),
    ])

    renderer = MarkdownRenderer(styles, frame.width, frame.height)
    story = []
    for path in collect_sources(SRC):
        with open(path, encoding="utf-8") as fh:
            renderer.parse(fh.read())

    body = renderer.story

    n_code  = sum(1 for f in body if isinstance(f, CodeBlock))
    n_table = sum(1 for f in body if isinstance(f, Table))
    n_chap  = sum(1 for f in body if isinstance(f, Paragraph)
                  and getattr(f, "_is_h1", False)
                  and getattr(f, "_chapter_num", 0))
    n_app   = sum(1 for f in body if isinstance(f, Paragraph)
                  and getattr(f, "_is_appendix", False))
    STATS[:] = [(str(n_chap), "CHAPTERS"), (f"{n_code}", "CODE EXAMPLES"),
                (str(n_table), "TABLES"), (str(n_app), "APPENDICES")]

    # attach the chapter list to every part-divider page
    current = None
    part_chapters = {}
    for fl in body:
        if isinstance(fl, PartDivider):
            current = fl
            part_chapters[id(fl)] = []
        elif isinstance(fl, Paragraph) and getattr(fl, "_is_h1", False):
            if getattr(fl, "_is_appendix", False):
                current = None
                continue
            num = getattr(fl, "_chapter_num", 0)
            if current is not None and num:
                current.chapters.append((num, getattr(fl, "_toc_label", "")))

    # cover page is drawn by the template; start content on the next page
    story.append(NextPageTemplate("toc"))
    story.append(PageBreak())

    story.append(Paragraph("Contents", ParagraphStyle(
        "TOCTitle", parent=styles["H1"], fontSize=26, spaceAfter=2)))
    story.append(Paragraph(
        '<font color="#B4532A">Everything in this note, at a glance</font>',
        ParagraphStyle("TOCSub", parent=styles["Body"], fontSize=9,
                       textColor=COPPER, spaceAfter=14)))
    story.append(HRFlowable(width="100%", thickness=1.1, color=COPPER,
                            spaceBefore=0, spaceAfter=12))
    story.append(make_toc(styles))

    # A small task-oriented index at the end of the contents block.
    story.append(Spacer(1, 14))
    story.append(Paragraph("Quick lookup", styles["H2"]))
    story.append(Paragraph(
        "Where to go when you already know what you are looking for.",
        ParagraphStyle("ql", parent=styles["Body"], fontSize=8.6,
                       textColor=MUTED, spaceAfter=6)))
    quick = [
        ("Read a module header and instantiate it correctly", "3, 14"),
        ("Work out the width or sign of an expression", "6, Appendix B"),
        ("Decide between = and <= assignments", "9"),
        ("Understand why a simulator hangs or races", "1.6, 8, 25"),
        ("Write a latch by accident (and fix it)", "8.6, 28.3, 25.2"),
        ("Build a multiplexer, adder, ALU or shifter", "15"),
        ("Write a counter, shift register or LFSR", "16"),
        ("Infer block RAM instead of flip-flops", "17"),
        ("Design a state machine that survives review", "18"),
        ("Add or debug a FIFO or a handshake", "19"),
        ("Cross a clock domain safely", "20"),
        ("Drive a bidirectional pin", "21"),
        ("Write a self-checking testbench", "22, 23"),
        ("Print, dump and read files in a testbench", "24"),
        ("Chase an x, a race or a sim/synth mismatch", "25"),
        ("Know whether a construct synthesises", "27, 28"),
        ("Make a design meet timing", "29"),
        ("Move code to SystemVerilog or VHDL", "32"),
        ("Look up a system task or compiler directive", "Appendix C, D"),
        ("Decode a compiler or simulator error", "Appendix F"),
        ("Practise with worked exercises", "Appendix I"),
    ]
    rows = [[Paragraph(_inline(a), styles["TableText"]),
             Paragraph(_inline(b), styles["TableText"])] for a, b in quick]
    t = Table(rows, colWidths=[frame.width * 0.76, frame.width * 0.24],
              hAlign="LEFT", repeatRows=0)
    style = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 2.2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2.4),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("LINEBELOW", (0, 0), (-1, -2), 0.35, HexColor("#E1E7EA")),
        ("BOX", (0, 0), (-1, -1), 0.4, HexColor("#DCE3E7")),
    ]
    t.setStyle(TableStyle(style))
    story.append(t)

    story.append(NextPageTemplate("body"))
    story.extend(body)

    doc.multiBuild(story)
    return doc


def write_outline(path: str, entries) -> None:
    """Attach a clean, properly nested outline (PyMuPDF) to the saved PDF."""
    try:
        import pymupdf
    except ImportError:  # pragma: no cover
        print("pymupdf not available: outline skipped")
        return

    toc = []
    in_part = False
    h1_level = 0
    prev = 0
    for kind, label, page in entries:
        if kind == "part":
            in_part = True
            lvl = 1
        elif kind == "appendix":
            in_part = False
            lvl = 1
        elif kind == "h1":
            lvl = 2 if in_part else 1
        else:                                    # section
            lvl = (h1_level + 1) if h1_level else 2
        lvl = min(lvl, prev + 1)                 # never skip a level
        toc.append([lvl, label, page])
        if kind != "h2":
            h1_level = lvl
        prev = lvl

    if not toc:
        return

    doc = pymupdf.open(path)
    doc.set_toc(toc)
    tmp = path + ".tmp"
    doc.save(tmp, garbage=3, deflate=True)
    doc.close()
    os.replace(tmp, path)


PREVIEW_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Verilog HDL — The Complete Concept Notes</title>
<style>
  :root {
    --ink: #1B2A33;
    --navy: #0E3B45;
    --copper: #B4532A;
    --paper: #FCFAF5;
    --rule: #DDE4E8;
    --muted: #7D8C97;
  }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body {
    display: flex; flex-direction: column;
    font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: var(--ink); background: var(--paper);
  }
  header {
    display: flex; align-items: center; gap: 18px; flex-wrap: wrap;
    padding: 12px 20px; background: var(--navy); color: #fff;
    border-bottom: 3px solid var(--copper);
  }
  header h1 { font-size: 17px; margin: 0; letter-spacing: .2px; font-weight: 700; }
  header .meta { font-size: 12px; color: #B9D2D8; }
  header .spacer { flex: 1 1 auto; }
  header a.btn {
    font-size: 12.5px; font-weight: 600; text-decoration: none;
    padding: 7px 12px; border-radius: 4px;
    color: #0E3B45; background: #E8D3C6;
  }
  header a.btn.ghost { background: transparent; color: #E8D3C6; border: 1px solid #4B6F78; }
  header a.btn:hover { filter: brightness(1.06); }
  main { flex: 1 1 auto; display: flex; min-height: 0; }
  aside {
    width: 280px; flex: 0 0 280px; overflow-y: auto;
    border-right: 1px solid var(--rule); background: #fff; padding: 14px 0 30px;
  }
  aside .label {
    font-size: 10px; letter-spacing: .16em; text-transform: uppercase;
    color: var(--copper); font-weight: 700; padding: 0 18px 8px;
  }
  aside a {
    display: block; padding: 6px 18px; font-size: 12.5px; color: var(--ink);
    text-decoration: none; line-height: 1.35; border-left: 3px solid transparent;
  }
  aside a:hover { background: #F3F7F8; border-left-color: var(--copper); }
  aside a.part {
    font-weight: 700; color: var(--navy); margin-top: 10px;
    font-size: 12px; letter-spacing: .02em; background: #F4F7F8;
  }
  aside a.num { color: var(--muted); font-size: 11px; }
  iframe { flex: 1 1 auto; border: 0; width: 100%; height: 100%; background: #525659; }
  .hint { padding: 8px 18px; font-size: 11px; color: var(--muted); }
  @media (max-width: 820px) {
    main { flex-direction: column; }
    aside { width: 100%; flex: 0 0 auto; max-height: 34vh; border-right: 0;
            border-bottom: 1px solid var(--rule); }
    iframe { flex: 1 1 auto; }
  }
</style>
</head>
<body>
<header>
  <h1>VERILOG HDL <span style="font-weight:400;color:#B9D2D8">— The Complete Concept Notes</span></h1>
  <span class="meta">__META__</span>
  <span class="spacer"></span>
  <a class="btn" href="__PDF__" target="_blank" rel="noopener">Open / download PDF</a>
</header>
<main>
  <aside>
    <div class="label">Contents</div>
    __NAV__
    <div class="hint">Links jump to a page in the embedded PDF.</div>
  </aside>
  <iframe id="viewer" src="__PDF__#view=FitH" title="Verilog notes PDF"></iframe>
</main>
<script>
  const viewer = document.getElementById('viewer');
  document.querySelectorAll('aside a[data-page]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      viewer.src = '__PDF__#page=' + a.dataset.page + '&view=FitH';
    });
  });
</script>
</body>
</html>
"""


def write_preview(path: str, pdf_name: str, entries, meta: str) -> None:
    """Write a small HTML viewer with a chapter sidebar next to the PDF."""
    nav = []
    for kind, label, page in entries:
        if kind == "part":
            nav.append(f'<a class="part" data-page="{page}" href="#">{escape(label)}</a>')
        elif kind in ("h1", "appendix"):
            nav.append(f'<a data-page="{page}" href="#">{escape(label)}</a>')
    html = (PREVIEW_HTML
            .replace("__NAV__", "\n    ".join(nav))
            .replace("__META__", escape(meta))
            .replace("__PDF__", pdf_name))
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(html)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("-o", "--out", default=os.path.join(
        HERE, "Verilog-Complete-Notes.pdf"))
    args = ap.parse_args()
    doc = build(args.out)
    write_outline(args.out, doc.outline_entries)

    n_chapters = sum(1 for k, l, _ in doc.outline_entries
                     if k == "h1" and l[:1].isdigit())
    n_app = sum(1 for k, _, _ in doc.outline_entries if k == "appendix")
    meta = f"{doc.page} pages · {n_chapters} chapters · {n_app} appendices"
    preview = os.path.join(os.path.dirname(os.path.abspath(args.out)), "index.html")
    write_preview(preview, os.path.basename(args.out), doc.outline_entries, meta)

    print(f"written: {args.out}")
    print(f"written: {preview}")
    print(f"pages: {doc.page}")


if __name__ == "__main__":
    main()
