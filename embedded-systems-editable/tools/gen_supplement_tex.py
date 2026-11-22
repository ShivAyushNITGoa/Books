#!/usr/bin/env python3
"""Generate minimal .tex files for Deep Analysis supplement pages.

Each page includes the fully-rendered background PNG (artwork/page-sNN.png)
which contains the header, section boxes, step-by-step block diagram, section
text, and footer. This matches the content-page approach of using a flattened
background PNG with text overlaid.

No printed folio -> excluded from the folio->physical link map automatically.
"""
import os

OUTDIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "pages")


def make_tex(num):
    img = "artwork/page-s%02d.png" % num
    return (
        "% Supplement: Deep Analysis for Chapter " + str(num) + "\n"
        "% Fully rendered PNG background (header, boxes, diagram, text, footer).\n"
        "% No printed folio -> excluded from the folio->physical link map automatically.\n"
        "\\AddToShipoutPictureBG*{%\n"
        "\\AtPageLowerLeft{\\begin{picture}(0,0)%\n"
        "\\put(0,0){\\includegraphics[width=\\paperwidth,height=\\paperheight]{" + img + "}}%\n"
        "\\end{picture}}}\n"
        "\\null\\clearpage\n"
    )


def main():
    os.makedirs(OUTDIR, exist_ok=True)
    for n in range(1, 58):
        path = os.path.join(OUTDIR, "page-s%02d.tex" % n)
        with open(path, "w") as f:
            f.write(make_tex(n))
    print("generated 57 minimal supplement .tex files (PNG background only)")


if __name__ == "__main__":
    main()
