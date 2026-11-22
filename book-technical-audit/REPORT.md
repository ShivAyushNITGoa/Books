# GitHub recovery check and technical audit of the original book

## Scope and status

The repository’s original `Embedded_Systems_Design_Student_Guide_Modules_1-5_2026_compressed.pdf` is unchanged. This report concerns **that original PDF**, not the previously edited 350-page reconstruction: the editable sources, corrected preview and prior review files are absent from the current workspace and were not located on the GitHub refs examined. Consequently, none of the edits below has been applied to the book in this workspace. Several issues had been corrected in the earlier, now-unavailable reconstruction; the original still contains them.

The entire PDF was inventoried programmatically; selected high-risk pages and figure conflicts were inspected in detail. This is **not** a deep independent verification of every formula, sentence, illustration or code example in all 350 pages, and it is not a safety certification. Page references below are physical PDF pages (the document viewer’s page count), not printed folios.

## GitHub and recoverability

- GitHub repository: https://github.com/ShivAyushNITGoa/Books. The default `main` tip inspected was `8663c78dbe63a5f07aadbfa29432a20b529a7154`. The current workspace branch is `arena/38062073-books`; it has no local commits beyond that base and was not listed among the remote branches.
- Checked the recursive trees of all eight listed live branch tips and the head commits of the four closed, unmerged PRs #2, #3, #6 and #7. No `.tex` files or editable embedded-systems project appeared in those trees. The original PDF exists on `main`; the other inspected tips predate it. The default-branch commits query for `embedded-systems-editable` returned no commits. This checks those refs and that path; it does not establish that every historical object or external backup has been searched.
- Two GitHub releases contain TV12 video artifacts rather than this project. No Actions artifacts were listed. Neither the reconstruction nor its build history is in the present checkout, its reflog or its stash.
- The original PDF hash is `0cc2448241d9740f9bbbc8ac47ce84476d8a5ac924e99c7db09471db3d5d0730`. Preserve it as the source of record. Recover the earlier project from the user’s copy/session backup or rebuild it before applying editable corrections. Do not replace the original with a rasterized or annotation-only PDF and call it editable.

## Structural inventory

The original contains 350 A4-sized pages, 83 outline entries, 246 internal links and 179 URI links. All internal destinations are in range, but this does **not** mean they are semantically correct. The index links for “Case studies, hardware” and “ESP32-S3 platform” on physical p. 347 both land on physical p. 334 (printed 326, chapter summaries), rather than physical p. 344 (printed 337, hardware case studies). Other destinations and external URLs were not exhaustively checked for relevance or availability.

Physical pp. 343–344 jump from printed folio 335 to 337; pp. 346–347 both visibly print 339. The PDF text layer on p. 350 contains an obscured footer number 399 as well as visible 342. Keep physical numbers when reporting issues; fix printed references only with an explicit cross-reference audit. Text extraction alone also finds obscured text and figures, so visible-page inspection is necessary.

## High-priority corrections

### 1. H-bridge safety and figure wiring — physical p. 101

The diagram labels the left leg Q1 (upper), Q2 (lower), and the right leg Q3 (upper), Q4 (lower). Yet its “Brake / low-side” row sets Q3 and Q4 ON together: that is same-leg shoot-through, not low-side braking. The “Shoot-through in left leg” row sets Q1 and Q3 ON, the two high-side switches, not the two left-leg switches. In addition, the graphical motor path ends beside rather than visibly joining the switch-node legs. It is a teaching graphic, not a complete circuit, but those gaps can mislead.

**Proposed correction under these exact labels:** forward `(Q1,Q2,Q3,Q4)=(ON,OFF,OFF,ON)`, reverse `(OFF,ON,ON,OFF)`, low-side brake `(OFF,ON,OFF,ON)`, all off `(OFF,OFF,OFF,OFF)`. If showing forbidden left-leg shoot-through, `(ON,ON,OFF,OFF)` must be prominently marked **never command**. Redraw the motor connections to the two switching nodes; distinguish conductive connections from arrows. Physical drive logic, polarity, current recirculation, body diodes, interlocks, dead time, thermal limits and fault handling require a device-specific design. Do not apply any conceptual state table directly to hardware.

### 2. Stepper motor power-stage safety — physical p. 318

The source says to disconnect the motor before changing current-limit settings but does not explicitly require removing motor power first. **Proposed correction:** power down the driver and motor supply before connecting or disconnecting the motor, unless the actual manufacturer explicitly allows the operation; follow the carrier-specific current-setting procedure and allow stored energy to discharge. Treat the displayed `VREF/(5×RSENSE)` as device- and board-specific, not a universal potentiometer rule; actual resistor value, current setting, full/microstep behavior, cooling and measurement method must be verified for the exact carrier.

### 3. ADS1115 data integrity — physical pp. 268 and 278

- **p. 268:** The source multiplies 4 × 16 × 860 to get 55.04 kbit/s while simultaneously assuming 860 conversions/s total and 215 four-channel scans/s. It counts channels twice. Under the stated aggregate assumption, `860 × 16 = 13,760 bit/s`, equivalently `215 scans/s × 4 × 16`. These are ideal raw conversion bits, not I²C traffic or a guaranteed scan rate; MUX reconfiguration and transaction overhead reduce practical throughput.
- **p. 278:** The single-shot listing writes `0xC5E3` and immediately reads the conversion register, even though the surrounding text says to wait. The old result can be read. Poll CONFIG.OS with a bounded timeout or use a correctly configured ready signal, then select/read the conversion register; check I²C errors and input limits. At 860 SPS, `1/860 ≈ 1.163 ms` is a nominal conversion period, not by itself a worst-case safe delay. TI’s data sheet specifies data-rate variation and single-shot OS semantics [S1]; its application note illustrates timing margin [S2]. Implement helpers for the actual API and validate behavior, rather than treating pseudocode as a production driver.

### 4. Diagnostic records — physical p. 287

The source states `4096 × 16 / 100 = 655.36 s` for 100 **events/s**, mixing bytes with event rate. Correct elapsed time is `4096 records / (100 records/s) = 40.96 s`. The shown fields sum to at least 20 bytes (`4+4+2+2+4+2+2`); `sizeof` may be larger due to padding. For 4096 such 20-byte serialized records the minimum data storage is 81,920 bytes, excluding metadata and padding. Define byte order, layout/version, CRC coverage, overflow behavior and persistence endurance explicitly.

### 5. Boot and update recovery — physical p. 291

The figure is titled boot/update/recovery but actually displays alarm-clock NORMAL/SET TIME/SET ALARM/RINGING states. The code also falls through without booting if the active image is valid and no valid pending candidate exists. **Proposed correction:** replace the unrelated diagram with a labelled reset → validate → select → boot/recovery flow; add a normal valid-active path and handle invalid candidate/failed commit. This alone is not a secure bootloader. Define cryptographic authentication versus CRC, trust anchors, anti-rollback policy, power-fail-safe metadata, trial boot confirmation, fallback after boot failures and bounded authenticated recovery where required. Test interruption at every erase/write/commit boundary. Avoid promising that a CRC authenticates an image.

### 6. Protocol and electrical examples — physical pp. 169, 279, 286, 298 and 329

- **p. 169, SPI:** Ordinary single-data-rate SPI samples one bit per clock **cycle** per direction, with a sampling edge and a shifting edge chosen by CPOL/CPHA—not one new bit on every edge. Double-data-rate variants are device-specific [S3].
- **pp. 279 and 286, MCP4725:** `0x40` followed by two data bytes is a DAC-register write, not the device’s two-data-byte fast-write command [S4]. P. 286 calls three data bytes a fast write and calculates 36 clocks. At 400 kHz and counting an address byte plus one ACK/NACK clock per byte: fast write is `(1+2)×9 = 27 clocks = 67.5 µs`; a 0x40 register write is `(1+3)×9 = 36 clocks = 90 µs`. Both are clock-only idealizations, excluding start/stop and software gaps. Do not confuse the DAC command’s “fast mode” with the I²C bus speed class. P. 279’s 0.8057 LSB value needs the unit **mV**.
- **p. 298, CAN:** The shown efficiency denominator lists overhead but omits payload. Correct definition is useful payload bits / total bits in the defined frame or bus-occupancy interval, including payload and applicable overhead, stuffing and, if defined, inter-frame time. Arbitration, errors and retransmission also matter for worst-case bus analysis.
- **p. 329, I²C:** The source adds address/data **bytes** directly to ACK **bits**. Clock count is `8×(address-byte count + data-byte count) + ACK/NACK clock count`; divide by SCL frequency for clock-only time and account for start/stop, repeated addressing, stretching and other overhead. For normal I²C each transferred byte has a ninth ACK/NACK clock [S5].

## Other substantive content and editorial issues

| Physical page | Finding | Correction or review action |
| --- | --- | --- |
| 23 | “pipeline fill + n cycles” leaves fill unspecified. | For an ideal k-stage, single-issue no-stall pipeline: `n+k−1` cycles, n≥1; add stalls and flushes. |
| 24 | Narrative gives 50 µs while a later example uses 40 µs. | Label them as independent scenarios if intentional; the 40 µs example has zero margin before overhead. |
| 41 | `((1<<width)−1)<<shift` is unsafe as a general C recipe. | Use an appropriately sized unsigned type and validate width, shift and width+shift; shifting by at least the promoted operand width is undefined. Handle full-width masks separately. Recover/replace the truncated paragraph with a labelled editorial explanation. |
| 79 | Sampling formula visibly stops after `fs > 2`; the image shows datasheet functional diagrams, not the named breakout board. | State `fs > 2 fmax` under the ideal band-limited assumption, with anti-alias filter margin; correct the caption. |
| 83, 236 | The supposed standard R–2R reference image uses visibly unequal component values, contrary to the adjacent two-value ladder explanation. | Replace with a verified correctly labelled R–2R schematic or describe and analyze this unequal-rung network accurately; verify its provenance and rights. |
| 106 | The 48 kHz/16-bit/stereo sentence stops after `=`. | Complete as `1.536 Mbit/s = 192 kB/s` raw, before framing and padding. |
| 155 | Claims backlog must grow without bound when average service is **equal** to arrival. | Sustained service below arrivals can grow backlog; equality can be bounded with perfectly matched arrivals/service but provides no recovery margin. Burst and service guarantees require separate analysis. |
| 231 | A sensor-side 2 mV RMS noise is divided by 10 as if measured at the amplifier output. | If 2 mV is input-referred, it stays 2 mV input-referred and ideally produces 20 mV at gain 10 before added noise. If 2 mV is output-referred, 0.2 mV input-referred is valid; clarify the premise. |
| 223 | Next address is inferred from the start of a preceding object, with no object size. | Align the **end** address of the preceding object; state its size and occupied interval before concluding `0x20000010`. |
| 243, 245, 249 | Prose calls the visible figure a real external H-bridge, physical FPGA architecture or full JTAG diagram, but the rendered image is a simplified conceptual overlay. | Change captions/prose or supply appropriate verified figures. In particular a conceptual JTAG sequence is not the complete 16-state transition graph. |
| 246 | Timing-slack formula is truncated; skew is written without sign convention. | Define setup slack as required minus actual arrival time and define clock skew/sign and uncertainty explicitly. Use actual static timing analysis for sign-off. |
| 274 | PWM formula gives endpoint scaling `raw×255/1023`, while code uses `raw >> 2`. | Label the implemented map as truncation; the formulas differ (e.g. raw=4: 1 vs integer endpoint result 0). State the separately used voltage convention. |
| 282 | “14-byte transaction” clocks 14 byte-times but does not say whether address bytes are included. | Define whether the 14 bytes include address, register pointer and data; add address/repeated-start overhead if not. |
| 339–340 | Problem set lacks worked answers and some assumptions are ambiguous. | Add a solution key specifying byte conventions, prescaler encoding, endpoint vs code-bin scaling, scan-clock overhead and skew sign. The source’s P13 answer depends on whether 1 ns skew is adverse or favorable; P14 differs for kB vs KiB. |

Several other pages have visibly truncated paragraphs or conflicting image/caption layers. These have not been exhaustively triaged here; do not invent the lost author wording. Each repair should be identified as editorial, grounded in a primary reference and visually checked after typesetting. Device claims, licenses, attribution, code compilation and safety procedures require independent confirmation.

## Authoritative references consulted

- [S1] Texas Instruments, [ADS111x data sheet, Rev. E](https://www.ti.com/lit/ds/symlink/ads1115.pdf), especially single-shot mode, OS and data-rate sections.
- [S2] Texas Instruments, [ADS1115 application note SBAA437](https://www.ti.com/lit/pdf/sbaa437), configuration example and timing margin.
- [S3] Analog Devices, [Introduction to SPI Interface](https://www.analog.com/en/resources/analog-dialogue/articles/introduction-to-spi-interface.html), CPOL/CPHA and sampled/shifted edges.
- [S4] Microchip, [MCP4725 data sheet DS20002039E](https://ww1.microchip.com/downloads/aemDocuments/documents/MSLD/ProductDocuments/DataSheets/MCP4725-Data-Sheet-20002039E.pdf), §6.1 and Figures 6-1/6-2, fast and DAC-register command formats.
- [S5] NXP, [I²C-bus specification UM10204](https://www.nxp.com/docs/en/user-guide/UM10204.pdf), byte transfer and acknowledge ninth clock.

The source PDF itself is the evidence for quoted wording and page locations. External links above were consulted for selected device/protocol corrections, not to validate all claims or figure licensing in the book.

## Reproducibility and next steps

Install PyMuPDF (`python3 -m pip install pymupdf`), then from the repository root run:

```sh
python3 book-technical-audit/check_original.py
python3 book-technical-audit/test_calculations.py
```

The first script checks the original hash, structural counts, selected source-error anchors and the two wrong index destinations. The second exercises arithmetic/edge cases and the idealized H-bridge state logic. Neither tests actual hardware nor verifies every link, figure or claim.

To continue the requested correction work, restore the earlier `embedded-systems-editable/` folder (including its assets, sources and documentation) or explicitly authorize reconstruction again. Then apply these fixes in the editable text and diagrams, build a new preview, verify changed pages and link targets, and resume a chapter-by-chapter primary-source review. The corrections listed here are a prioritized starting point, not a claim that remaining issues are exhausted.
