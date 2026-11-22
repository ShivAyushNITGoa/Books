#!/usr/bin/env python3
"""Regression tests for the current 350-page preview; requires PyMuPDF.
This cannot validate physical circuit safety, visual layouts, or licenses.
"""
from fractions import Fraction
from pathlib import Path
import pymupdf
root = Path(__file__).resolve().parents[1]
with pymupdf.open(root / 'preview.pdf') as pdf:
    assert len(pdf) == 350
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
        222: ['15M/96M=156.25 ms', 'log₂(131072)=17'],
        224: ['8192/32=256', '2+0.04×60=4.4 ns'],
        226: ['32×22.5=720'],
        227: ['11520 frames/s', '128/500k=256'],
        228: ['0.5≈16384', '8192≈0.25'],
        229: ['64×48000=3.072 MMAC/s'],
        230: ['10 mV full-scale', 'gain 200'],
        231: ['100/800=0.125'],
        233: ['(68−1.76)/6.02=11.0'],
        234: ['0.8/3.3×4096=993'],
        235: ['4.096/16384=250'],
        237: ['5×700/1023=3.421'],
        239: ['72M/[72×1000]=1 kHz'],
        240: ['0.392 N·m'],
        241: ['2×I²R=11.52 W'],
        242: ['12×0.12=1.44 W'],
        244: ['4.608 Mbit/s'],
        246: ['8.2 ns', '122 MHz'],
        247: ['(0.8/1.0)²=0.64'],
        248: ['0.15×20p×1²×200M=0.6 mW'],
        250: ['92.16 kB/s', '11.38'],
        253: ['6000/6000=100%', '6554'],
        260: ['2000/16M=125', '5 V/1024=4.8828'],
        261: ['11.90 ns', '0.8057'],
        262: ['7.519 ns', '270,336'],
        263: ['1.6098 mA'],
        264: ['4.65 ms', '62.5'],
        265: ['5×2048/4096=2.5'],
        268: ['28.8 Mbit/s', '0.8057 mV'],
        269: ['5.31 mW', '1900 B'],
        271: ['1.024/4.096×65536=16384', '84M/(84×25k)=40', '5.0−6.7=−1.7'],
        274: ['raw×5000/1023', 'raw>>2'],
        275: ['64 samples at 16 kS/s', '4 ms'],
        276: ['3.3/4096=0.805664'],
        278: ['4.096/65536=62.5', '1/860=1.1628'],
        279: ['VDD/4096', '1.650 V'],
        280: ['5+32−1=36'],
        281: ['100M/20k=5000', '100 MHz/4096'],
        282: ['14×9=126', '315'],
        285: ['(code×3300+2047)/4095'],
        286: ['2×128×2=512', '4000000/10=400,000'],
        287: ['4096×16/100=655.36'],
        289: ['3.82 ms', '1.18 ms'],
        290: ['(5−3.3)×0.12=0.204'],
        296: ['0.25²×0.1=6.25'],
        298: ['100-bit frame', '200'],
        300: ['125M×4=500'],
        317: ['fosc/(4096×(prescale+1))'],
        318: ['VREF/(5×RSENSE)'],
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
print('OK: 350-page PDF, selected corrected text and calculation regressions')
