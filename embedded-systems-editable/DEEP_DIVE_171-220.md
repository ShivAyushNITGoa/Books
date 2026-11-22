# Worked study companion: physical pages 171–220

Page numbers are physical PDF pages. These are teaching models, not safety-certified designs. Device datasheets, RTOS API behaviour, protocol specifications, pin assignments and safety ratings must be checked against the exact target.

## 1. CAN arbitration and utilisation (pp. 171–172)

CAN is a message-oriented multi-master bus. During identifier arbitration, a dominant bit (0) overwrites a recessive bit (1); a node sending recessive but observing dominant withdraws without corrupting the winning frame. Lower numerical identifiers generally win under the same base/extended rules. Arbitration is non-destructive, but a low-priority message can wait behind repeated higher-priority traffic.

Worked utilisation estimate: three messages each consume about 150 µs on the wire and repeat every 5 ms, 10 ms and 20 ms:

`U = 150/5000 + 150/10000 + 150/20000 = 0.03 + 0.015 + 0.0075 = 0.0525` (5.25%)

This first-order estimate excludes exact bit stuffing, inter-frame spacing, errors and other traffic; response-time analysis remains necessary. Classic CAN carries up to 8 data bytes; CAN FD supports larger payloads — do not mix frame formats when calculating utilisation.

## 2. Ethernet serialization lower bound (pp. 174–175)

A 1,500-byte payload on a 100 Mbit/s link requires:

`1500 × 8 / 100,000,000 = 12,000 / 100,000,000 = 0.000120 s = 120 µs`

This is the payload-bits lower bound only. End-to-end response also includes Ethernet framing, inter-frame gap, headers, switch queueing, routing, transport processing and possible retransmission. "Gigabit Ethernet" describes nominal link rate, not end-to-end task latency.

## 3. USB raw transfer-rate calculation (pp. 177–178)

At 12 Mbit/s full-speed, a raw 10 MB file requires:

`10,000,000 × 8 / 12,000,000 = 80,000,000 / 12,000,000 ≈ 6.67 s`

Real time is longer because of packet overhead, handshakes, host scheduling, software copies and storage speed. USB 2.0 defines low-speed (1.5 Mbit/s), full-speed (12 Mbit/s) and high-speed (480 Mbit/s) modes; advertised link rate is not application throughput.

## 4. Wireless average-current estimate (pp. 179–180)

A node draws 18 mA for 20 ms once every 2 s and 20 µA (0.020 mA) for the remaining 1.98 s:

`I_avg = (18 mA × 0.020 s + 0.020 mA × 1.98 s) / 2 s`
`     = (0.36 + 0.0396) / 2 = 0.3996 / 2 = 0.1998 mA ≈ 200 µA`

This excludes battery self-discharge and extra retry events. Range depends on transmit power, antenna, enclosure, body/wall losses, interference, receiver sensitivity and regulatory limits — not merely the radio label.

## 5. Network traffic budget and queue accumulation (pp. 183–184)

A 32-byte application record sent every 5 ms creates `32 / 0.005 = 6,400` payload bytes/s per flow. At 8 bits/byte that is `6,400 × 8 = 51.2 kbit/s` before framing. Ten such flows create 512 kbit/s of payload rate.

Queue accumulation: packets arrive at 150/s, consumer services 200/s after a 100 ms pause. The pause creates `150 × 0.100 = 15` queued packets. The consumer's spare capacity is `200 − 150 = 50` packets/s, so draining the backlog takes `15 / 50 = 0.3 s` once normal arrivals continue. A burst can leave telemetry stale long after the pause ends.

## 6. Platform timing allocation (pp. 185–186)

For a 2 ms end-to-end alarm deadline, a possible allocation:

| Stage | Time |
|---|---|
| Release / driver | 100 µs |
| Local decision logic | 300 µs |
| Bus waiting / serialization | 400 µs |
| Gateway forwarding | 500 µs |
| Receiving / action | 300 µs |
| **Total** | **1.6 ms** |

This leaves `2.0 − 1.6 = 0.4 ms` margin. Each allocation needs a defensible bound for the real protocol and topology. Clearly separate wire time, driver processing, task execution and queueing — avoid double-counting or omitting overhead.

## 7. Set-top frame-storage estimate (pp. 198–199)

An uncompressed 1920 × 1080 image at 4 bytes/pixel occupies:

`1920 × 1080 × 4 = 8,294,400 bytes ≈ 7.91 MiB`

Three buffers require about `3 × 7.91 = 23.7 MiB` before alignment, decoder reference frames, UI surfaces, audio and OS. Compressed bit rate understates decoded memory bandwidth; use the SoC datasheet and format-specific calculation.

## 8. Ink-jet raster storage (pp. 201–202)

A 600-dpi monochrome raster across an 8.5-inch width has `600 × 8.5 = 5,100` dots per line. At 1 bit/dot that is `5100 / 8 = 637.5 → 638 bytes` per line after byte rounding. Four colour planes at 1 bit/dot require about `4 × 638 = 2,552 bytes` per full-width line, before halftoning or grayscale bit depth.

Firing is position-synchronous: encoder edges establish position, raster data selects a nozzle, and a controlled pulse produces a drop. If the raster buffer empties, pause or abort safely rather than firing with missing data.

## 9. Laser-printer raster memory (pp. 204–205)

For an A4 page at 600 dpi, dimensions are approximately 4,960 × 7,016 dots. A 1-bit monochrome page is:

`4,960 × 7,016 / 8 = 34,799,360 / 8 = 4,349,920 bytes ≈ 4.35 MB` (decimal)

Four one-bit colour planes would be roughly `4 × 4.35 = 17.4 MB`. Compression, banding and actual printable area change the required memory. The electrophotographic sequence is: charge → expose → develop → transfer → fuse/clean.

## 10. PDA battery estimate (pp. 207–208)

A 1,200 mAh battery at an average 40 mA load gives an ideal capacity estimate of:

`1,200 / 40 = 30 hours`

Real usable time is lower due to conversion losses, temperature, battery ageing, peak-current limits and reserve policy. If sleep current is excessive, improving active CPU speed alone may not materially improve runtime. Persistent records need a clear commit strategy so battery removal or brownout does not corrupt user data.

## 11. Requirements-to-evidence traceability (pp. 192–194)

Verification asks whether the implementation satisfies its specification; validation asks whether the specified product meets its intended use. A weak requirement ("the network shall be reliable") should be refined to a measurable one: "for the defined 1-second supervisory update interval, the controller shall detect stale data within 3 intervals, log a fault, and preserve local control behaviour during a network outage."

A test result only applies to the hardware revision, firmware build, configuration and test setup that produced it — record those identifiers with the evidence.

## 12. Elevator state machine and safety boundary (pp. 188–190)

A simplified service state machine contains INITIALISE, IDLE, DOOR_OPEN, DOOR_CLOSING, MOVING_UP, MOVING_DOWN, LEVELING and FAULT. Movement is requested only when the controller's prescribed door-closed/interlock conditions and drive readiness are satisfied; loss of a required condition invokes the defined stop/fault path.

**Safety boundary**: emergency stop, overspeed protection, door interlock and final limits must not depend solely on ordinary application scheduling or a network message. The state machine is pedagogical only; a real lift requires a certified safety architecture, risk analysis and conformity assessment.

## Sources and verification status

The calculations were checked with `tools/test_preview.py`, which now covers 220 pages and includes regression anchors for the worked calculations on pp. 172, 175, 178, 180, 184, 186, 199, 202, 205 and 208. The timer-wrap and field-mask C helpers in `examples/` were compiled and run with `cc -std=c11 -Wall -Wextra -Werror -fsanitize=undefined`. See `REVIEW_171-220.md` for per-page changes. These examples do not validate any particular device, board, RTOS port, protocol implementation or safety mechanism.
