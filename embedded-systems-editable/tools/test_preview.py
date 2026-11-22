#!/usr/bin/env python3
"""Regression tests for the current 220-page preview; requires PyMuPDF.
This cannot validate physical circuit safety, visual layouts, or licenses.
"""
from fractions import Fraction
from pathlib import Path
import pymupdf
root = Path(__file__).resolve().parents[1]
with pymupdf.open(root / 'preview.pdf') as pdf:
    assert len(pdf) == 220
    assert all(abs(p.rect.width - 595.28) < 0.2 and abs(p.rect.height - 841.89) < 0.2 for p in pdf)
    checks = {
        22: ['PC; read varies by core'],
        23: ['n + k − 1 cycles'],
        24: ['0.15 s assuming the stated CPI'],
        25: ['*GPIOA_ODR |= (1u << 5)'],
        31: ['Prototypes can test uncertain sensor assumptions'],
        36: ['Conceptual SRAM read/write path'],
        38: ['4-way associativity gives 32 sets'],
        40: ['Signed overflow is undefined'],
        41: ['3-bit field at bit 3 has mask 0x38'],
        44: ['service rate − arrival rate'],
        48: ['In secure boot'],
        52: ['Ready/valid handshake example'],
        54: ['N equal samples span (N − 1) periods'],
        56: ['20 consecutive samples span 19 ms'],
        65: ['not sufficient'],
        70: ['15.2 Analogue conditioning circuit'],
        76: ['centred-bin error'],
        83: ['Common ideal ladder'],
        85: ['Vout=1.875 V'],
        89: ['raw unsigned subtraction is modulo'],
        93: ['level-appropriate control drive'],
        98: ['four-phase unipolar mapping'],
        101: ['The Q1–Q4 labels agree'],
        102: ['braking path must be sized to absorb it'],
        103: ['disable the bridge and latch the fault'],
        105: ['phase-aligned'],
        106: ['1,536,000 bit/s'],
        109: ['sign conventions must be stated'],
        113: ['structured or OTP variants'],
        119: ['recovery path and access policy'],
        120: ['frame format, identifier length and bit timing'],
        122: ['Core; external', 'Bare metal/RTOS', 'Many embedded products'],
        123: ['measured numbers'],
        133: ['Peak rate excludes protocol overhead', 'Microstep is command resolution'],
        167: ['A0–A2/addressing'],
        172: ['150/5000 + 150/10000 + 150/20000 = 0.0525'],
        175: ['1500 x 8 / 100,000,000 = 120 us'],
        178: ['10,000,000 x 8 / 12,000,000'],
        180: ['(18 mA x 0.020 s + 0.020 mA x 1.98 s)/2 s'],
        184: ['6,400 payload bytes/s'],
        186: ['1.6 ms and leaves 0.4 ms margin'],
        199: ['8,294,400 bytes'],
        202: ['5,100 dots per line'],
        205: ['4.35 MB'],
        208: ['1,200/40 = 30 hours'],
    }
    for page, anchors in checks.items():
        text = ' '.join(pdf[page-1].get_text().split())
        for anchor in anchors:
            assert ''.join(anchor.split()) in ''.join(text.split()), (page, anchor, text)
    text = pdf[24].get_text()
    assert 'uint32_t *GPIO_ODR' not in text
assert 4 + 5 - 1 == 8
assert Fraction(20_000_000 * 3, 2 * 200_000_000) == Fraction(3,20)
assert Fraction(256 * 16, 8) == 512
assert (4096 // 32 // 4).bit_length() - 1 == 5
assert ((1 << 3) - 1) << 3 == 0x38
assert Fraction(100, 15-5) == 10
assert Fraction(2*15,16) == Fraction(15,8)
assert (100 - 990) % 1000 == 110
assert 20-1 == 19
assert Fraction(2,10) < 1 and 2 > 1  # utilisation below one; C > deadline
print('OK: 220-page PDF, selected corrected text and calculation regressions')
