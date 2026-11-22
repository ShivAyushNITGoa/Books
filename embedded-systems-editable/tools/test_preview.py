#!/usr/bin/env python3
"""Regression tests for the current 407-page preview (350 content + 57 deep-analysis supplements); requires PyMuPDF.
This cannot validate physical circuit safety, visual layouts, or licenses.
"""
from fractions import Fraction
from pathlib import Path
import pymupdf
root = Path(__file__).resolve().parents[1]
with pymupdf.open(root / 'preview.pdf') as pdf:
    assert len(pdf) == 407
    assert all(abs(p.rect.width - 595.28) < 0.2 and abs(p.rect.height - 841.89) < 0.2 for p in pdf)
    checks = {
        24: ['PC; read varies by core'],
        25: ['n + k − 1 cycles'],
        26: ['0.15 s assuming the stated CPI'],
        27: ['*GPIOA_ODR |= (1u << 5)'],
        35: ['Prototypes can test uncertain sensor assumptions'],
        41: ['Conceptual SRAM read/write path'],
        43: ['4-way associativity gives 32 sets'],
        46: ['Signed overflow is undefined'],
        47: ['3-bit field at bit 3 has mask 0x38'],
        51: ['service rate − arrival rate'],
        56: ['In secure boot'],
        61: ['Ready/valid handshake example'],
        64: ['N equal samples span (N − 1) periods'],
        66: ['20 consecutive samples span 19 ms'],
        78: ['not sufficient'],
        84: ['15.2 Analogue conditioning circuit'],
        91: ['centred-bin error'],
        99: ['Common ideal ladder'],
        101: ['Vout=1.875 V'],
        106: ['raw unsigned subtraction is modulo'],
        112: ['level-appropriate control drive'],
        118: ['four-phase unipolar mapping'],
        122: ['The Q1–Q4 labels agree'],
        123: ['braking path must be sized to absorb it'],
        124: ['disable the bridge and latch the fault'],
        127: ['phase-aligned'],
        128: ['1,536,000 bit/s'],
        132: ['sign conventions must be stated'],
        137: ['structured or OTP variants'],
        144: ['recovery path and access policy'],
        145: ['frame format, identifier length and bit timing'],
        148: ['Core; external', 'Bare metal/RTOS', 'Many embedded products'],
        149: ['measured numbers'],
        161: ['Peak rate excludes protocol overhead', 'Microstep is command resolution'],
        207: ['A0–A2/addressing'],
        214: ['150/5000 + 150/10000 + 150/20000 = 0.0525'],
        218: ['1500 x 8 / 100,000,000 = 120 us'],
        222: ['10,000,000 x 8 / 12,000,000'],
        225: ['(18 mA x 0.020 s + 0.020 mA x 1.98 s)/2 s'],
        231: ['6,400 payload bytes/s'],
        234: ['1.6 ms and leaves 0.4 ms margin'],
        251: ['8,294,400 bytes'],
        255: ['5,100 dots per line'],
        259: ['4.35 MB'],
        263: ['1,200/40 = 30 hours'],
        279: ['15M/96M=156.25 ms', 'log₂(131072)=17'],
        281: ['8192/32=256', '2+0.04×60=4.4 ns'],
        283: ['32×22.5=720'],
        284: ['11520 frames/s', '128/500k=256'],
        285: ['0.5≈16384', '8192≈0.25'],
        286: ['64×48000=3.072 MMAC/s'],
        287: ['10 mV full-scale', 'gain 200'],
        288: ['100/800=0.125'],
        290: ['(68−1.76)/6.02=11.0'],
        291: ['0.8/3.3×4096=993'],
        292: ['4.096/16384=250'],
        294: ['5×700/1023=3.421'],
        296: ['72M/[72×1000]=1 kHz'],
        297: ['0.392 N·m'],
        298: ['2×I²R=11.52 W'],
        299: ['12×0.12=1.44 W'],
        301: ['4.608 Mbit/s'],
        303: ['8.2 ns', '122 MHz'],
        304: ['(0.8/1.0)²=0.64'],
        305: ['0.15×20p×1²×200M=0.6 mW'],
        307: ['92.16 kB/s', '11.38'],
        310: ['6000/6000=100%', '6554'],
        317: ['2000/16M=125', '5 V/1024=4.8828'],
        318: ['11.90 ns', '0.8057'],
        319: ['7.519 ns', '270,336'],
        320: ['1.6098 mA'],
        321: ['4.65 ms', '62.5'],
        322: ['5×2048/4096=2.5'],
        325: ['28.8 Mbit/s', '0.8057 mV'],
        326: ['5.31 mW', '1900 B'],
        328: ['1.024/4.096×65536=16384', '84M/(84×25k)=40', '5.0−6.7=−1.7'],
        331: ['raw×5000/1023', 'raw>>2'],
        332: ['64 samples at 16 kS/s', '4 ms'],
        333: ['3.3/4096=0.805664'],
        335: ['4.096/65536=62.5', '1/860=1.1628'],
        336: ['VDD/4096', '1.650 V'],
        337: ['5+32−1=36'],
        338: ['100M/20k=5000', '100 MHz/4096'],
        339: ['14×9=126', '315'],
        342: ['(code×3300+2047)/4095'],
        343: ['2×128×2=512', '4000000/10=400,000'],
        344: ['4096×16/100=655.36'],
        346: ['3.82 ms', '1.18 ms'],
        347: ['(5−3.3)×0.12=0.204'],
        353: ['0.25²×0.1=6.25'],
        355: ['100-bit frame', '200'],
        357: ['125M×4=500'],
        374: ['fosc/(4096×(prescale+1))'],
        375: ['VREF/(5×RSENSE)'],
    }
    for page, anchors in checks.items():
        text = ' '.join(pdf[page-1].get_text().split())
        for anchor in anchors:
            assert ''.join(anchor.split()) in ''.join(text.split()), (page, anchor, text)
    text = pdf[26].get_text()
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
print('OK: 407-page PDF, selected corrected text and calculation regressions')
