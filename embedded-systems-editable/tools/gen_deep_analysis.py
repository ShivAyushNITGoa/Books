#!/usr/bin/env python3
"""Generate 'Deep Analysis' supplement pages for every chapter.

Each supplement is a self-contained LaTeX page appended after a chapter's
content pages. It carries NO printed folio, so it is excluded from the
folio->physical link map and existing folios/CONTENTS stay valid. The
supplement adds IEEE-level depth: a formal model, quantitative analysis,
a worked example, and key takeaways.

Content is defined in CHAPTERS below as structured data.
"""
import os
import re

OUTDIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "pages")

# (num, title, formal_model, analysis, worked_example, takeaways)
CHAPTERS = [
(1, "Introduction to Embedded Systems",
 "An embedded system is a computing system dedicated to a specific function within a larger mechanical or electrical system, operating under real-time constraints. Formally, it is the tuple $\\mathcal{E} = \\langle H, S, I, O, \\Phi, \\mathcal{T} \\rangle$ where $H$ is the hardware platform, $S$ the software specification, $I$ and $O$ the input and output signal sets, $\\Phi : I \\times S \\times H \\rightarrow O \\times S'$ the transition function mapping inputs and state to outputs and next state, and $\\mathcal{T}$ the timing constraints under which correctness must hold.",
 "The function/hardware boundary is the central design locus. Hardware provides deterministic, low-latency signal capture and actuation; software provides programmability and adaptability. The trade-off is captured by the cost function $C = \\alpha \\, T_{\\text{worst}} + \\beta \\, P_{\\text{avg}} + \\gamma \\, D$, where $T_{\\text{worst}}$ is worst-case execution time, $P_{\\text{avg}}$ average power, and $D$ development complexity, with $\\alpha,\\beta,\\gamma$ reflecting the application's priority weights.",
 "A sensor samples at $f_s = 1\\,\\text{kHz}$. Required processing per sample is $t_p = 0.4\\,\\text{ms}$, and the deadline equals one sample period $T = 1/f_s = 1\\,\\text{ms}$. Utilization $U = t_p / T = 0.40 = 40\\%$. Since $U < 1$ with margin, the system is schedulable on a single processor; the $60\\%$ residual budget absorbs interrupts, scheduling overhead, and future feature growth.",
 ["Embedded correctness is defined jointly over function, timing, power, and reliability, not over program text alone.",
  "The hardware/software partition is a design decision with measurable cost consequences.",
  "Schedulability is a quantitative, deadline-driven property testable before deployment."]),

(2, "Embedded System Architecture",
 "An embedded architecture is described by the memory--CPU--I/O interconnect triple $\\langle \\mathcal{M}, \\mathcal{C}, \\mathcal{B} \\rangle$ where $\\mathcal{M}$ is the memory hierarchy, $\\mathcal{C}$ the processor core with its datapath and control, and $\\mathcal{B}$ the bus fabric joining them. Architectural correctness requires that every memory access resolve to a unique, correctly-typed location within its declared timing window.",
 "The key structural trade-off is between throughput and determinism. A wide, shared bus maximizes bandwidth but introduces arbitration latency and non-determinism; point-to-point interconnects (e.g., AXI) increase determinism and scalability at the cost of routing area. The design equation balances bandwidth demand $B_d = \\sum_i r_i w_i$ against the bus service time $T_s$; if $B_d \\cdot T_s > 1$ the bus is a bottleneck.",
 "A core reads a 32-bit word from SRAM at $f_{clk}=80\\,\\text{MHz}$. The SRAM has a 2-cycle access latency. The sustainable read bandwidth is $B = 32\\,\\text{bit} \\times 80\\,\\text{MHz} / 2 = 1.28\\,\\text{Gbps}$. If two masters each demand $0.9\\,\\text{Gbps}$, total demand $1.8\\,\\text{Gbps} > 1.28\\,\\text{Gbps}$: the bus saturates and a wider/faster memory or a second bank is required.",
 ["Architecture is the allocation of function across memory, compute, and interconnect under a timing budget.",
  "Bandwidth demand must be summed across all masters and compared to the service-rate ceiling before committing to a bus width.",
  "Determinism is purchased with interconnect design, not with software alone."]),

(3, "ARM Processor Architecture",
 "The ARM processor is a load--store RISC architecture. The architectural state is the register file $R = \\{r_0,\\dots,r_{15}\\}$, the program counter $P$, and the CPSR condition flags. Each instruction is a function $f: R \\times P \\rightarrow R' \\times P'$ that operates only on registers, never directly on memory, except through load/store instructions.",
 "The fixed 4-byte aligned instruction and the conditional execution of the ARM7/ARM9 families reduce branch overhead and improve pipeline efficiency, but introduce code-size/MIPS trade-offs. The Cortex-M family adds a Thumb-2 state that trades instruction width for code density. Pipeline depth $d$ sets the branch penalty: a mispredicted branch costs roughly $d$ cycles, motivating branch prediction or delay slots.",
 "A Cortex-M4 executes a tight loop of 4 instructions at $72\\,\\text{MHz}$. With a 3-stage pipeline and no stalls, throughput is $72\\,\\text{M} / 4 = 18\\,\\text{MIPS}$. If each loop iteration has one 1-cycle load stall, effective throughput falls to $72\\,\\text{M} / 5 = 14.4\\,\\text{MIPS}$, a $20\\%$ penalty attributable to memory latency, not the core.",
 ["RISC load--store structure makes the core regular, pipelineable, and small.",
  "Instruction width and pipeline depth are the primary determinants of effective MIPS.",
  "Memory latency, not the ALU, usually limits real-world embedded throughput."]),

(4, "SHARC DSP Architecture",
 "The SHARC (Super Harvard Architecture Single-Chip Computer) is a SIMD-oriented fixed-point/floating-point DSP. Its dual-harvest structure exposes two independent data paths, $A$ and $B$, each with its own register file, so a single instruction can operate on two data streams simultaneously: $[a,b] \\rightarrow [f_A(a), f_B(b)]$.",
 "The design intent is to sustain the multiply-accumulate (MAC) throughput that filtering requires. For an $N$-tap FIR filter, the cycles per sample are $C_{s} \\approx N / m$, where $m$ is the number of parallel MAC units. SHARC's SIMD datapath doubles $m$, halving $C_s$ for the same clock, which directly doubles the achievable sample rate for a given filter order.",
 "A 40-tap FIR filter on a single-MAC core at $300\\,\\text{MHz}$ needs $C_s \\approx 40$ cycles/sample, capping the rate at $7.5\\,\\text{MS/s}$. A SHARC-style dual-MAC datapath needs $C_s \\approx 20$ cycles/sample, doubling the rate to $15\\,\\text{MS/s}$ for the same clock and filter order, without changing the arithmetic precision.",
 ["SIMD datapaths convert filter order into a throughput budget, not just a latency cost.",
  "Parallel MAC count $m$ is the lever that sets achievable sample rate for a given filter.",
  "DSP architectures optimize the inner loop that dominates signal-processing workloads."]),

(5, "Architectural Design Methodology",
 "Architectural design maps a requirements set $\\mathcal{R}$ to a structure $\\mathcal{S} = \\langle \\mathcal{C}, \\mathcal{C}_{\\text{rel}}, \\mathcal{N} \\rangle$ of components $\\mathcal{C}$, connectivity $\\mathcal{C}_{\\text{rel}}$, and a set of allocations $\\mathcal{N}$ onto hardware. The methodology is a function $\\mathcal{M}_{\\text{arch}}: 2^{\\mathcal{R}} \\rightarrow 2^{\\mathcal{S}}$ that must satisfy every requirement $r \\in \\mathcal{R}$ while optimizing a cost objective.",
 "The central tension is exploration versus commitment. Early decisions (partitioning, bus selection) have exponential downstream impact but are made under the most uncertainty. A layered methodology separates functional decomposition (what), structural mapping (how connected), and allocation (on what), deferring commitment until each layer's decisions are constrained by measured alternatives.",
 "Three candidate architectures for a motor controller are evaluated on latency $L$, power $P$, and area $A$. Weights are $w_L=0.5, w_P=0.3, w_A=0.2$. Candidate scores (normalized) give: A1 = $0.5(0.8)+0.3(0.6)+0.2(0.7)=0.71$; A2 = $0.5(0.6)+0.3(0.8)+0.2(0.5)=0.64$; A3 = $0.5(0.7)+0.3(0.7)+0.2(0.9)=0.75$. A3 wins on the weighted objective even though no single metric is best.",
 ["Architecture is a sequence of mapping decisions under uncertainty, not a single step.",
  "Layering functional, structural, and allocation decisions defers commitment and preserves alternatives.",
  "Weighted objectives expose the real trade-off; no single metric identifies the best architecture."]),

(6, "Memory Organization",
 "Memory organization defines a hierarchy $H = \\{L_0, L_1, \\dots, L_n\\}$ of storage levels ordered by access time $t_i$ and capacity $c_i$, with $t_0 < t_1 < \\dots$ and $c_0 < c_1 < \\dots$. The design invariant is the locality principle: the average access time $\\bar{t} \\approx \\sum_i p_i t_i$ is minimized when the hit probabilities $p_i$ are highest at the fastest levels.",
 "The cache equation governs whether a level helps: a cache of hit rate $h$, access time $t_c$, and miss penalty $t_m$ yields average time $\\bar{t} = h \\, t_c + (1-h)\\, t_m$. The cache is a net win only if $\\bar{t} < t_{\\text{nocache}}$. Increasing capacity raises $h$ but adds access time and area; the optimal point balances the marginal hit-rate gain against the marginal access-time cost.",
 "A cache has $t_c=2\\,\\text{cyc}$, $t_m=20\\,\\text{cyc}$, and hit rate $h=0.9$. Then $\\bar{t} = 0.9(2)+0.1(20) = 1.8+2.0 = 3.8\\,\\text{cyc}$. Without the cache, access is $20\\,\\text{cyc}$. The cache gives a $20/3.8 \\approx 5.3\\times$ speedup. If a larger cache raises $h$ to $0.95$ but $t_c$ to $3\\,\\text{cyc}$, $\\bar{t}=0.95(3)+0.05(20)=2.85+1.0=3.85\\,\\text{cyc}$: the larger cache is actually marginally worse, illustrating that hit rate and access time must be traded together.",
 ["The memory hierarchy is a probability-weighted trade of access time against capacity.",
  "The cache decision rule compares $\\bar{t}$ against the uncached access time, not hit rate alone.",
  "Bigger caches are not automatically better; the hit-rate/latency product determines the outcome."]),

(7, "Data Operations",
 "Data operations are the arithmetic and logic functions $F: D^n \\rightarrow D^m$ over a data domain $D$ of width $w$. Correctness requires that each operation respect the domain's representation: unsigned range $[0, 2^w-1]$, signed two's-complement range $[-2^{w-1}, 2^{w-1}-1]$, and the overflow semantics that each operation implies.",
 "The central data-operation concern is width and overflow. A $w$-bit addition of $a$ and $b$ produces a $w+1$-bit result $r = a + b$; if $r \\ge 2^w$ the overflow flag is set and the stored $w$-bit result is $r - 2^w$. Unsigned and signed additions differ only in the interpretation of the sign bit, so two's-complement arithmetic unifies them. Shift operations halve or double the effective exponent, but lose bits at the ends.",
 "Add two 8-bit unsigned values $200$ and $100$: $200+100=300$. Since $2^8=256$ and $300>256$, overflow occurs; the stored result is $300-256=44$. The carry-out flag records the overflow. In two's-complement the same bit patterns represent $-56$ and $-156$; the sum is $-212$, which again overflows an 8-bit signed range $[-128,127]$ and wraps to $+44$ stored with the sign/overflow flag set.",
 ["Data width fixes the domain and therefore the overflow behavior of every operation.",
  "Two's-complement makes unsigned and signed addition share the same hardware.",
  "Shifts are cheap scaling but silently discard bits; track overflow flags explicitly."]),

(8, "Bus Configurations",
 "A bus is a shared communication channel characterized by its width $w$ (bits/transaction), clock rate $f$, and protocol overhead $o$. The effective bandwidth is $B_{\\text{eff}} = w \\, f \\, (1 - o)$, and the service time for $N$ bytes is $T_s = N / B_{\\text{eff}}$. Bus correctness requires an arbitration function that grants the medium to one master at a time.",
 "The fundamental bus trade-off is shared simplicity versus arbitration contention. A single shared bus minimizes wiring but forces serialization: the aggregate demand $\\sum_i B_i$ must satisfy $\\sum_i B_i \\le B_{\\text{eff}}$, or latency grows without bound. Multi-master buses add arbitration latency $t_a$ per transaction; the throughput benefit of higher clocking must exceed this per-transaction tax.",
 "A 32-bit bus at $100\\,\\text{MHz}$ with $10\\%$ protocol overhead has $B_{\\text{eff}} = 32 \\times 100\\,\\text{M} \\times 0.9 = 2.88\\,\\text{Gbps}$. Three masters each needing $1.2\\,\\text{Gbps}$ demand $3.6\\,\\text{Gbps} > 2.88\\,\\text{Gbps}$; the bus saturates and frame latency grows. Splitting into two 16-bit buses each at $100\\,\\text{MHz}$ gives $2 \\times 16 \\times 100\\,\\text{M} \\times 0.9 = 2.88\\,\\text{Gbps}$ aggregate but halves per-transaction arbitration cost, improving latency under contention.",
 ["Bus bandwidth is the effective rate after protocol overhead, not the raw clock times width.",
  "Total master demand must be compared against $B_{\\text{eff}}$; exceeding it causes unbounded latency growth.",
  "Arbitration is the price of sharing; segmented buses trade wiring for contention relief."]),

(9, "System-on-Chip (SoC)",
 "A SoC integrates processor cores, memory, and peripherals on one die, described by the integration set $\\mathcal{I} = \\{c_1,\\dots,c_k, m, p_1,\\dots,p_j\\}$ and the on-chip interconnect $\\mathcal{B}_{\\text{on}}$. SoC correctness is a partitioning problem: each function is mapped to a block such that the interconnect latency between communicating blocks satisfies their timing constraints.",
 "The SoC trade-off is integration density versus verification complexity and routing congestion. On-chip memory is fast and dense but expensive in area; off-chip memory is cheap but slow and high-latency. The interconnect must deliver aggregate bandwidth $B_{\\text{agg}} = \\sum_{\\text{pairs}} r_{ij}$ within the routing and clock budget, while keeping latency deterministic for real-time blocks.",
 "An SoC has one CPU at $100\\,\\text{MHz}$ reading 32-bit words from on-chip SRAM (1-cycle) and one DMA writing from off-chip SDRAM (10-cycle latency). The CPU needs $100\\,\\text{M} \\times 4\\,\\text{B} = 400\\,\\text{MB/s}$; the DMA needs $200\\,\\text{MB/s}$. Total $600\\,\\text{MB/s}$. If the shared bus delivers $800\\,\\text{MB/s}$, utilization is $75\\%$ with headroom; if it delivers only $500\\,\\text{MB/s}$, the system stalls and the DMA must be moved to a dedicated port.",
 ["SoC design is a partitioning problem balancing area, latency, and interconnect bandwidth.",
  "On-chip vs off-chip memory is a latency-versus-cost decision that shapes the whole budget.",
  "Aggregate interconnect demand, not individual block speed, determines SoC viability."]),

(10, "Scalable Bus Architectures",
 "A scalable bus architecture is one whose bandwidth grows with the number of attached blocks. Formally, an architecture is scalable if the per-block bandwidth $B/n$ remains bounded below a constant as the block count $n \\rightarrow \\infty$, while total bandwidth $B(n)$ grows at least linearly with $n$.",
 "The trade-off is topology complexity versus contention. A shared bus has $B$ fixed regardless of $n$, so $B/n \\rightarrow 0$: it is not scalable. A crossbar or mesh interconnect grows $B$ with $n$ but adds routing area and power $\\propto n^2$ (crossbar) or $\\propto n$ (mesh with constant degree). The scalability invariant is that per-hop latency and per-block bandwidth stay bounded.",
 "A crossbar with $n=4$ ports each at $200\\,\\text{MB/s}$ gives total $800\\,\\text{MB/s}$ and per-port $200\\,\\text{MB/s}$. At $n=8$, a shared bus still gives $200\\,\\text{MB/s}$ total (not scalable, per-port $25\\,\\text{MB/s}$); a crossbar gives $8 \\times 200 = 1600\\,\\text{MB/s}$ (per-port $200\\,\\text{MB/s}$, constant). The crossbar is scalable; the shared bus is not, even at identical per-port rates.",
 ["Scalability is defined by per-block bandwidth staying bounded as block count grows.",
  "Topology (crossbar, mesh, ring) determines the growth law of total bandwidth and routing cost.",
  "A bus that keeps the same total bandwidth as you add blocks is not scalable."]),

(11, "Alarm Clock Design",
 "An alarm clock is a real-time system with a periodic time-keeping task and an event-driven alarm task. The formal model is a set of tasks $\\mathcal{T} = \\{\\tau_{\\text{tick}}, \\tau_{\\text{alarm}}, \\tau_{\\text{display}}\\}$ with periods $T_i$, execution times $C_i$, and deadlines $D_i \\le T_i$. Correctness requires that every deadline be met under the chosen scheduling policy.",
 "The design trade-off is clock accuracy versus power. A crystal oscillator provides high accuracy but consumes more power; an RC oscillator is cheap and low-power but drifts. The alarm logic must compare the accumulated time against the set alarm, so the tick period directly sets timekeeping resolution and the alarm comparison latency. Total utilization $U = \\sum C_i / T_i$ must stay below 1 for the chosen policy.",
 "A tick task runs every $1\\,\\text{s}$ with $C=0.2\\,\\text{ms}$, the display refresh every $100\\,\\text{ms}$ with $C=0.5\\,\\text{ms}$, and the alarm compare every $1\\,\\text{s}$ with $C=0.1\\,\\text{ms}$. Then $U = 0.2/1000 + 0.5/100 + 0.1/1000 = 0.0002 + 0.005 + 0.0001 = 0.0053 = 0.53\\%$. The system is lightly loaded; the $99.5\\%$ margin lets the MCU sleep deeply between ticks, which is the real power win.",
 ["An alarm clock is a small real-time system governed by the same schedulability rules as any other.",
  "Timekeeping accuracy versus power is the primary architectural trade-off.",
  "Low utilization enables deep sleep, which is where the power budget is actually saved."]),

(12, "Hybrid Architectures",
 "A hybrid architecture combines two or more computational paradigms, e.g., a general-purpose processor (GPP) plus a DSP or an FPGA fabric, described by the partition $\\mathcal{P} = \\{P_{\\text{gpp}}, P_{\\text{dsp}}, P_{\\text{fpga}}\\}$ where each partition $P_k$ is assigned a subset of the function set $\\mathcal{F}$. Correctness requires that inter-partition communication satisfy both functional and timing interfaces.",
 "The trade-off is flexibility versus efficiency. A GPP is maximally flexible but least efficient; an FPGA is efficient for bit-level and parallel data but costly in area and power per operation; a DSP is efficient for arithmetic-heavy loops. The partitioning objective minimizes $C = \\sum_k (\\alpha_k A_k + \\beta_k P_k + \\gamma_k L_k)$ where $A, P, L$ are area, power, and latency of each partition, and the communication overhead between partitions is added explicitly.",
 "A filter is partitioned: 80\\% of the MACs on a DSP, 20\\% of control on a GPP, with a shared SRAM. The DSP does $800\\,\\text{MAC/sample}$ at $1\\,\\text{W}$; the GPP does control at $0.2\\,\\text{W}$. Total power $1.2\\,\\text{W}$, area $A_{\\text{dsp}}+A_{\\text{gpp}}+A_{\\text{sram}}$. If the whole filter moved to the GPP, power would rise to $4\\,\\text{W}$ but area would fall and flexibility increase. The hybrid wins on power at the cost of partitioning complexity.",
 ["Hybrid architectures trade partitioning complexity for efficiency across paradigms.",
  "Each paradigm (GPP, DSP, FPGA) has a distinct efficiency profile; matching function to paradigm is the goal.",
  "Inter-partition communication cost must be counted, not ignored, in the partition objective."]),

(13, "Embedded Design Life Cycle (EDLC)",
 "The Embedded Design Life Cycle is the sequence of phases $\\mathcal{L} = \\{\\text{req}, \\text{spec}, \\text{design}, \\text{impl}, \\text{test}, \\text{deploy}, \\text{maintain}\\}$ with gates $G_i$ between them. Each phase produces a verifiable artifact, and a gate passes only if the artifact satisfies its acceptance criteria $A_i$. The life cycle is a function mapping requirements to a maintained system through verified artifacts.",
 "The trade-off is rigor versus schedule. A waterfall-style EDLC front-loads verification and reduces rework but delays executable artifacts; an iterative/incremental EDLC delivers executable increments early and absorbs change, at the cost of more process overhead per increment. The cost of a defect found at phase $k$ is roughly $C_{\\text{defect}}(k) \\propto C_0 \\cdot r^{k}$, so early verification is exponentially cheaper.",
 "A defect found in requirements costs about $1\\times$ to fix, in design $5\\times$, in implementation $10\\times$, in testing $50\\times$, and after deployment $200\\times$ (the classic defect-cost ratio). Investing $10\\times$ more in requirements review that catches one defect before design saves $5-10\\times$ versus catching it in implementation, making early verification the dominant economic lever.",
 ["EDLC is a verified-artifact pipeline; each gate is a cost-control point.",
  "Defect-fix cost grows exponentially with the phase in which it is found.",
  "Iterative delivery trades process overhead for earlier executable feedback and lower rework risk."]),

(14, "Program Modelling",
 "Program modelling captures a program's behaviour as a model $\\mathcal{M} = \\langle S, s_0, \\delta, O \\rangle$ with state set $S$, initial state $s_0$, transition relation $\\delta \\subseteq S \\times S$, and observation function $O: S \\rightarrow \\Sigma$ mapping states to observable outputs. Correctness is the property that all reachable states satisfy the specification, i.e., $\\forall s \\in \\text{Reach}(s_0): O(s) \\models \\phi$.",
 "The trade-off is model fidelity versus analyzability. A detailed model captures timing and concurrency accurately but risks state-space explosion where $|\\text{Reach}|$ grows exponentially with components. A coarse model is analyzable but omits the very timing properties real-time systems depend on. Abstraction and refinement let a tractable model be proven, then refined toward the implementation with preserved properties.",
 "A model with 3 independent 8-bit counters has up to $256^3 = 16.7\\,\\text{M}$ states. Explicit reachability is feasible but expensive. If the counters are independent and only their sum is observed, an abstracted model over the sum (range $0..768$) has $769$ states and can be analyzed exhaustively, preserving the observed-output property while cutting the state space by four orders of magnitude.",
 ["A program model is a state-transition system whose properties are checked over reachable states.",
  "Model fidelity and analyzability are in direct tension via state-space size.",
  "Abstraction and refinement let tractable models be proven and then mapped to the implementation."]),

(15, "Sensor Interface",
 "A sensor interface converts a physical measurand $x$ into a digital code $d$ through the chain $x \\rightarrow \\text{transducer} \\rightarrow \\text{signal-condition} \\rightarrow \\text{ADC} \\rightarrow d$. The interface's accuracy is bounded by the transducer sensitivity $S$, the conditioning noise $n$, and the ADC quantization step $q = V_{\\text{FS}} / 2^N$, giving an overall error budget $\\epsilon = \\sqrt{\\epsilon_{\\text{trans}}^2 + \\epsilon_{\\text{cond}}^2 + (q/\\sqrt{12})^2}$.",
 "The trade-off is resolution versus bandwidth and power. A higher-resolution ADC lowers quantization error but is slower and more power-hungry; a higher-bandwidth ADC captures fast events but has coarser resolution. The Nyquist criterion requires the sampling rate $f_s \\ge 2 f_{\\text{max}}$; oversampling by factor $M$ can improve effective resolution by $\\frac{1}{2}\\log_2 M$ bits by averaging quantization noise.",
 "A 10-bit ADC with $V_{\\text{FS}}=3.3\\,\\text{V}$ has $q = 3.3/1024 = 3.22\\,\\text{mV}$ and quantization noise $\\sigma_q = q/\\sqrt{12} = 0.93\\,\\text{mV}$. Oversampling by $M=16$ and averaging reduces the noise by $\\sqrt{16}=4$, giving an effective $10 + \\frac{1}{2}\\log_2 16 = 12$ bits. The same accuracy could be bought with a 12-bit ADC at lower oversampling, trading sample rate for resolution.",
 ["Sensor accuracy is a budget over transducer, conditioning, and quantization error.",
  "Resolution, bandwidth, and power compete in the ADC choice; oversampling trades rate for bits.",
  "The Nyquist rate sets the minimum sampling, not the accuracy, of the interface."]),

(16, "ADC",
 "An Analog-to-Digital Converter maps a continuous input $v(t) \\in [0, V_{\\text{FS}}]$ to an $N$-bit code $d \\in [0, 2^N-1]$ via $d = \\lfloor (v / V_{\\text{FS}}) \\cdot 2^N \\rfloor$. Quantization introduces an error $e_q = v - v_{\\text{ideal}}$ bounded by $|e_q| \\le q/2$ with $q = V_{\\text{FS}}/2^N$, and a quantization SNR of $\\text{SNR}_q \\approx 6.02N + 1.76\\,\\text{dB}$.",
 "The central ADC trade-off is speed versus resolution. Flash ADCs convert in one clock but use $2^N - 1$ comparators (area $\\propto 2^N$); SAR ADCs use one comparator and $N$ clocks (area $\\propto N$); delta-sigma ADCs trade speed for high resolution via noise shaping. The figure of merit $\\text{FOM} = P / (2^{\\text{ENOB}} \\cdot f_s)$ captures the power-per-conversion-step, and lower FOM is better.",
 "An ADC with $N=12$ has $\\text{SNR}_q \\approx 6.02(12)+1.76 = 74\\,\\text{dB}$. To reach $\\text{SNR}=90\\,\\text{dB}$ requires $N \\approx (90-1.76)/6.02 \\approx 14.7$, so 15 bits. A 15-bit flash ADC needs $2^{15}-1 = 32{,}767$ comparators; a SAR ADC needs 15 clocks and 1 comparator. At $1\\,\\text{MS/s}$, the SAR spends $15\\,\\mu\\text{s}$ per conversion, capping rate near $66\\,\\text{kS/s}$, while the flash sustains $1\\,\\text{MS/s}$ at enormous area cost.",
 ["ADC performance is the speed-versus-resolution trade captured by quantization SNR.",
  "Architecture (flash, SAR, delta-sigma) sets the area/speed/resolution profile.",
  "The FOM normalizes power across resolutions and rates, enabling architecture comparison."]),

(17, "DAC",
 "A Digital-to-Analog Converter maps an $N$-bit code $d$ to an analog output $v = d \\cdot q$ where $q = V_{\\text{FS}} / 2^N$ is the resolution step. The DAC's accuracy is limited by the step linearity (integral and differential nonlinearity, INL/DNL), and a monotonic DAC requires $\\text{DNL} \\le 1\\,\\text{LSB}$.",
 "The trade-off is update rate versus resolution and glitch energy. A binary-weighted DAC is fast but suffers from large resistor ratios and glitches at major code transitions; a R-2R ladder achieves better linearity with a manageable resistor set but has a settling-time limit set by the output RC. The conversion time $t_s$ and the settling time set the maximum update rate $f_u \\le 1/t_s$.",
 "An 8-bit DAC with $V_{\\text{FS}}=5\\,\\text{V}$ has $q = 5/256 = 19.5\\,\\text{mV}$. A code change from $127$ to $128$ should produce a $19.5\\,\\text{mV}$ step; if the DNL is $0.5\\,\\text{LSB}$, the actual step is between $9.8$ and $29.3\\,\\text{mV}$. If the settling time is $2\\,\\mu\\text{s}$, the maximum update rate is $1/2\\,\\mu\\text{s} = 500\\,\\text{kHz}$. Exceeding this rate causes the output to lag, corrupting the analog waveform.",
 ["DAC output is $d \\cdot q$; linearity (INL/DNL) bounds accuracy, monotonicity requires DNL $\\le 1$.",
  "Architecture trades update rate, resolution, and glitch energy.",
  "Settling time, not just code width, sets the usable update rate."]),

(18, "Timers and PWM",
 "A timer is a free-running or reloadable counter $c(t)$ that increments at the peripheral clock $f_{\\text{clk}}$. Pulse-Width Modulation generates a periodic waveform with period $T = (ARR+1)/f_{\\text{clk}}$ and duty $D = CCR/(ARR+1)$, where $ARR$ is the auto-reload value and $CCR$ the compare value. The timer's resolution is $\\Delta D = 1/(ARR+1)$.",
 "The trade-off is frequency resolution versus period range. A higher $ARR$ gives finer duty resolution $\\Delta D$ but a longer minimum period $T_{\\min}$ for a given frequency; a lower $ARR$ allows high frequency but coarse duty. The timer's bit depth $b$ gives resolution $\\Delta D = 2^{-b}$, and the PWM frequency $f_{\\text{pwm}} = f_{\\text{clk}} / (ARR+1)$ sets the actuator update rate.",
 "A timer at $f_{\\text{clk}}=72\\,\\text{MHz}$ with $ARR=999$ gives $f_{\\text{pwm}} = 72\\,\\text{M}/1000 = 72\\,\\text{kHz}$ and duty resolution $\\Delta D = 1/1000 = 0.1\\%$. For a $1\\,\\text{kHz}$ PWM (motor control), $ARR = 72{,}000-1$ gives $\\Delta D = 1/72000 \\approx 0.0014\\%$, a far finer duty step at the cost of needing a 17-bit counter (or overflow handling on a 16-bit timer).",
 ["PWM period and duty are set by $ARR$ and $CCR$ against the timer clock.",
  "Duty resolution and frequency range compete through the $ARR$ value.",
  "Timer bit depth fixes the achievable duty step; overflow must be handled for long periods."]),

(19, "Servo Motors",
 "A servo motor is a closed-loop actuator that positions its output shaft at an angle $\\theta$ via a feedback loop. The system is $\\theta(t)$ governed by the plant $G(s)$ and a controller $C(s)$; the closed-loop transfer function is $T(s) = \\frac{C(s)G(s)}{1 + C(s)G(s)}$. Correct positioning requires the steady-state error $e_{ss} = \\lim_{s\\to 0} s \\cdot \\frac{R(s)}{s(1+C(s)G(s))}$ to be within tolerance for a step input.",
 "The trade-off is response speed versus overshoot and stability. A high proportional gain $K_p$ reduces steady-state error and speeds response but increases overshoot and can destabilize; integral action $K_i$ eliminates steady-state error but adds phase lag, reducing margin; derivative action $K_d$ adds damping and improves stability at the cost of noise sensitivity.",
 "A servo plant $G(s) = \\frac{K}{s(s+a)}$ with $K=10, a=2$. With proportional control $C=K_p=5$, the closed loop has characteristic equation $s^2 + 2s + 50 = 0$, roots $s = -1 \\pm 7j$: stable with damping ratio $\\zeta = 1/\\sqrt{50} \\approx 0.14$, so high overshoot. Adding derivative $K_d=2$ gives $s^2 + (2+2K_d)s + 50 = s^2 + 6s + 50$, roots $s=-3\\pm\\sqrt{41}j$, $\\zeta = 6/(2\\sqrt{50}) \\approx 0.42$, a marked improvement in damping.",
 ["Servo correctness is a closed-loop stability and steady-state-error problem.",
  "P, I, D terms trade speed, accuracy, and stability; no term is free.",
  "Damping ratio and phase margin are the quantitative measures of a well-tuned servo."]),

(20, "Relay Interfacing",
 "A relay is an electromechanical switch whose coil, driven by a logic signal through a driver, opens or closes a high-power contact circuit. The interface must translate the logic domain to the coil domain and isolate the two. The coil current is $I_c = V_{\\text{coil}} / R_{\\text{coil}}$, and the driver must supply it while the logic output usually cannot.",
 "The trade-off is speed versus isolation and wear. Electromechanical relays provide galvanic isolation and handle high currents but are slow ($\\text{ms}$), have limited cycle life, and bounce on contact closure. Solid-state relays are fast and silent but offer no isolation and have leakage. The interface must add a flyback diode to absorb the coil's inductive kick $V = -L \\, di/dt$ and a current-limiting resistor.",
 "A relay coil needs $I_c = 5\\,\\text{V}/100\\,\\Omega = 50\\,\\text{mA}$, but a logic pin supplies only $8\\,\\text{mA}$. A transistor driver with $h_{FE}=50$ needs base current $I_b = 50\\,\\text{mA}/50 = 1\\,\\text{mA}$, within the logic pin's range. The coil inductance $L=100\\,\\text{mH}$ switched off in $t=1\\,\\mu\\text{s}$ produces a kick $V = 100\\,\\text{mH} \\cdot 50\\,\\text{mA}/1\\,\\mu\\text{s} = 5\\,\\text{kV}$ without a flyback diode, which would destroy the driver; the diode clamps this to the supply rail.",
 ["Relay interfacing translates logic to coil current and must isolate the domains.",
  "EM relays trade speed and life for isolation and current handling; SSRs trade isolation for speed.",
  "Inductive kick requires a flyback diode; driver current gain sets the required base drive."]),

(21, "Stepper Motors",
 "A stepper motor moves in discrete steps of angle $\\theta_s = 360^\\circ / (N_r \\cdot m)$ where $N_r$ is the number of rotor teeth and $m$ the number of phases energized per step. Position is controlled by counting steps: $\\theta = k \\cdot \\theta_s$ for $k$ steps. The motor torque $T$ depends on current $I$ and the phase angle, with detent torque setting the holding load capacity.",
 "The trade-off is step resolution versus torque and speed. Full-step mode energizes both phases, giving maximum torque but coarse resolution; half-step mode alternates, doubling resolution at the cost of ~30\\% less torque. Microstepping divides a step into sub-steps for smooth motion and finer resolution but reduces per-step torque and requires a current-regulated driver.",
 "A 200-step/rev motor (1.8$^\\circ$/step) in full-step mode has $\\theta_s = 1.8^\\circ$. In half-step mode it achieves 400 steps/rev ($0.9^\\circ$/step). To rotate $90^\\circ$: full-step needs $90/1.8 = 50$ steps; half-step needs $90/0.9 = 100$ steps, twice the count for twice the resolution. If full-step torque is $0.5\\,\\text{Nm}$, half-step torque is $\\approx 0.35\\,\\text{Nm}$, so the load must stay below this at the finer resolution.",
 ["Stepper position is step-count driven: $\\theta = k \\cdot \\theta_s$.",
  "Full, half, and microstep modes trade resolution against torque.",
  "Microstepping smooths motion and refines resolution at a torque cost."]),

(22, "H-Bridge",
 "An H-bridge is a four-switch circuit that drives a load $Z$ bidirectionally. With switches $S_1,S_2$ (high side/low side of one leg) and $S_3,S_4$ (the other leg), forward drive closes $S_1,S_4$ and reverse closes $S_2,S_3$. The load voltage $v_L \\in \\{+V, 0, -V\\}$ depending on the switching state, enabling bidirectional current and thus motor direction control.",
 "The central H-bridge concern is shoot-through: if both switches of a leg conduct simultaneously, current bypasses the load and short-circuits the supply. Dead time $t_{dt}$ must exceed the switch turn-off delay $t_{off}$ to prevent shoot-through, at the cost of distorting the output waveform at high frequency. The trade-off is switching loss (proportional to $f_{sw}$) versus conduction loss and dead-time distortion.",
 "Switches with $t_{off}=20\\,\\text{ns}$ require dead time $t_{dt} > 20\\,\\text{ns}$, say $50\\,\\text{ns}$, to guarantee no shoot-through. At $f_{sw}=20\\,\\text{kHz}$, the dead-time fraction is $2 \\cdot 50\\,\\text{ns} / 50\\,\\mu\\text{s} = 0.2\\%$, a small distortion. Switching loss per switch $P_{sw} \\approx V \\cdot I \\cdot t_{sw} \\cdot f_{sw}$; doubling $f_{sw}$ doubles $P_{sw}$, so the frequency must balance ripple (which falls with $f_{sw}$) against switching loss (which rises).",
 ["An H-bridge produces bidirectional load voltage through complementary switch pairs.",
  "Shoot-through is prevented by dead time exceeding the turn-off delay.",
  "Switching frequency trades output ripple against switching loss."]),

(23, "CODEC",
 "A CODEC (coder-decoder) converts between an analog signal and a compressed digital representation, or between two digital formats. The encoder maps input samples $x[n]$ to a bitstream $b[n]$; the decoder reconstructs $\\hat{x}[n]$. Reconstruction error is the quantization/compression error $e[n] = x[n] - \\hat{x}[n]$, characterized by the signal-to-noise ratio $\\text{SNR} = 10\\log_{10}(P_x/P_e)$.",
 "The trade-off is compression ratio versus quality and complexity. Higher compression removes more redundancy (smaller bitrate) but increases quantization noise and artifacts; lossless coding gives perfect reconstruction but no bitrate reduction. The rate-distortion function $R(D)$ formalizes the minimum rate $R$ needed to achieve distortion $D$; operating near $R(D)$ is optimal.",
 "A speech CODEC encodes 16-kHz audio. Uncompressed 16-bit PCM needs $16{,}000 \\times 16 = 256\\,\\text{kbps}$. A CODEC achieving $8\\,\\text{kbps}$ is a 32:1 compression. If the SNR drops from the PCM's $98\\,\\text{dB}$ to $35\\,\\text{dB}$, the distortion is still intelligible for speech, demonstrating that perceptual redundancy, not just sample redundancy, is being exploited. The rate-distortion trade is the CODEC's central design line.",
 ["A CODEC's quality is measured by the reconstruction error's SNR.",
  "Compression ratio, quality, and complexity form a three-way trade captured by $R(D)$.",
  "Perceptual coding exploits redundancy that sample-level metrics alone would not justify."]),

(24, "FPGA",
 "An FPGA is a reconfigurable array of logic blocks, routing resources, and I/O, programmed by a bitstream that sets the configuration of each configurable logic block (CLB) and interconnect. The architecture is a 2-D mesh $\\mathcal{G} = (V, E)$ where $V$ are CLBs and $E$ the routing, and a design is a mapping of the circuit's netlist onto $\\mathcal{G}$.",
 "The trade-off is flexibility versus efficiency and power. An FPGA can implement any synchronous circuit, giving maximum design flexibility and short time-to-prototype, but pays area, routing, and power overhead versus a fixed ASIC. The FPGA's efficiency is captured by the utilization $U = A_{\\text{used}}/A_{\\text{total}}$ and the achievable clock $f_{\\text{max}}$, which are limited by routing congestion.",
 "An FPGA has $100{,}000$ LUTs; a design uses $30{,}000$, giving $U = 30\\%$. If routing congestion limits $f_{\\text{max}}$ to $150\\,\\text{MHz}$, the FPGA delivers $30{,}000 \\times 150\\,\\text{M} = 4.5\\,\\text{GLUTOPS}$. An equivalent ASIC could run at $500\\,\\text{MHz}$ in the same logic, delivering $15\\,\\text{GLUTOPS}$ at far lower power and area, but requires a manufacturing run and offers no post-deployment reconfiguration.",
 ["An FPGA is a reconfigurable logic-and-routing mesh; a design is a netlist mapping onto it.",
  "Flexibility, efficiency, and power trade against each other: FPGA is flexible but inefficient.",
  "Utilization and achievable clock, set by routing congestion, determine FPGA throughput."]),

(25, "ASIC",
 "An ASIC is an application-specific integrated circuit whose logic and interconnect are fixed at manufacture. The design flow maps a specification to a physical chip through synthesis, place-and-route, timing closure, and fabrication. The ASIC's cost is the non-recurring engineering (NRE) cost plus the per-unit fabrication cost, $C_{\\text{unit}} = C_{\\text{NRE}}/N + C_{\\text{fab}}$ for $N$ units.",
 "The trade-off is unit cost and performance versus NRE and flexibility. An ASIC minimizes per-unit area, power, and cost at high volume, and achieves the highest clock, but the NRE is large and the design cannot be changed after fabrication. The break-even volume $N_{\\text{be}}$ is where the ASIC's total cost equals an FPGA's: $N_{\\text{be}} = C_{\\text{NRE}} / (C_{\\text{FPGA}} - C_{\\text{fab}})$.",
 "An ASIC has $C_{\\text{NRE}} = \\$2\\,\\text{M}$ and $C_{\\text{fab}} = \\$2$ per unit. An FPGA costs $C_{\\text{FPGA}} = \\$40$ per unit. Break-even $N_{\\text{be}} = 2{,}000{,}000 / (40 - 2) = 52{,}632$ units. Below ~53k units the FPGA is cheaper despite lower performance; above it the ASIC's per-unit savings outweigh the NRE. This is why ASICs dominate high-volume consumer products.",
 ["An ASIC fixes logic at manufacture; its economics are NRE plus per-unit fabrication cost.",
  "The ASIC-vs-FPGA decision reduces to a break-even volume calculation.",
  "ASICs win on per-unit area, power, and speed at high volume; FPGAs win on flexibility and low volume."]),

(26, "Diagnostic Ports",
 "Diagnostic ports expose a system's internal state for debugging and field diagnosis. A diagnostic interface is a function $D: S \\rightarrow \\Sigma_{\\text{diag}}$ mapping internal state $S$ to an observable diagnostic signal or message. Correctness requires that the interface expose enough state to localize faults without adding excessive latency or overhead to normal operation.",
 "The trade-off is observability versus overhead and security. More diagnostics improve fault localization but add hardware (pins, buffers), increase memory footprint, and can expose sensitive internals. Boundary-scan (JTAG) adds test logic to every chip for board-level diagnosis at the cost of pins and slight area; runtime diagnostics (logs, watchdogs) add software overhead but no extra hardware.",
 "A JTAG TAP adds 5 pins (TCK, TMS, TDI, TDO, TRST) and a boundary-scan register to each chip. For a 100-pin chip, 5 pins is a 5\\% pin overhead that enables board-level connectivity testing without a physical probe. A watchdog timer adds no pins but consumes a timer resource and a small code footprint; its value is detecting software hangs, which JTAG cannot, so the two are complementary rather than substitutable.",
 ["Diagnostics map internal state to observable signals for fault localization.",
  "Observability trades against overhead, footprint, and security exposure.",
  "JTAG (structural) and watchdogs (behavioural) diagnose different fault classes and complement each other."]),

(27, "Comparison Tables",
 "Comparison tables encode a structured decision between alternatives. Formally, a comparison is a matrix $M$ with rows as criteria $\\mathcal{C} = \\{c_1,\\dots,c_k\\}$ and columns as alternatives $\\mathcal{A} = \\{a_1,\\dots,a_n\\}$, with entries $m_{ij}$ the score of alternative $a_j$ on criterion $c_i$. A weighted decision is $D_j = \\sum_i w_i \\, m_{ij}$, selecting $\\arg\\max_j D_j$.",
 "The trade-off is completeness versus decidability. A table that omits a decisive criterion can rank alternatives incorrectly; a table with too many criteria drowns the signal in noise. Weight normalization $\\sum w_i = 1$ makes the objective comparable, and sensitivity analysis varies the weights to confirm the ranking is robust, not an artifact of a single weighting.",
 "Three MCUs are compared on clock $c_1$, power $c_2$, and cost $c_3$ with weights $0.4, 0.3, 0.3$. Scores (0-1): MCU-A = $0.8, 0.6, 0.5$; MCU-B = $0.7, 0.8, 0.7$; MCU-C = $0.9, 0.5, 0.4$. Weighted: A = $0.4(0.8)+0.3(0.6)+0.3(0.5)=0.67$; B = $0.4(0.7)+0.3(0.8)+0.3(0.7)=0.73$; C = $0.4(0.9)+0.3(0.5)+0.3(0.4)=0.61$. MCU-B wins. If power weight rises to $0.5$ (clock $0.3$, cost $0.2$), B = $0.3(0.7)+0.5(0.8)+0.2(0.7)=0.75$ still wins, confirming robustness.",
 ["A comparison table is a weighted matrix; the decision is $\\arg\\max_j \\sum_i w_i m_{ij}$.",
  "Weight normalization and sensitivity analysis test whether a ranking is robust.",
  "Omitting a decisive criterion is the most common source of a wrong comparison."]),

(28, "Formula Handbook",
 "A formula handbook is a collection of governing relations, each of the form $y = f(x_1, \\dots, x_n; \\theta)$ mapping inputs to outputs via parameters $\\theta$. A formula is usable for design only if its domain of validity (the range of $x$ and $\\theta$ for which $f$ is accurate) and its units are explicit; applying a formula outside its validity yields silently wrong results.",
 "The trade-off is generality versus accuracy. A handbook formula is a compact approximation valid under assumptions (linearity, small-signal, steady-state); a full model is accurate but unwieldy. The engineer's task is to select the least complex formula whose validity envelope contains the operating point, and to verify units and boundary conditions before substituting values.",
 "Ohm's law $V = IR$ is valid for resistive, linear, instantaneous circuits. For a capacitor, $I = C \\, dV/dt$ replaces it; using $V=IR$ on a capacitor is invalid. Applying $V=IR$ with $I=2\\,\\text{A}$, $R=5\\,\\Omega$ gives $V=10\\,\\text{V}$, correct within its domain. Substituting a capacitor's voltage into $V=IR$ would give a meaningless resistance, demonstrating that formula selection follows the component's physics, not convenience.",
 ["A formula is a parametrized function valid only within an explicit domain and unit system.",
  "Choose the least complex formula whose validity envelope contains the operating point.",
  "Unit consistency and boundary conditions must be checked before any substitution."]),

(29, "Solved University Questions",
 "A solved question demonstrates the application of a model to a specific instance. The method is: identify the governing formula $f$, extract the parameters from the givens, compute the unknown, and check the result against physical bounds. The general solution procedure is a function $\\Psi: \\text{givens} \\rightarrow \\text{answer}$ that is reproducible and verifiable.",
 "The trade-off is worked-detail versus conciseness. A fully worked solution exposes every substitution, making errors detectable and the method learnable, but is verbose; a concise solution saves space but hides the reasoning that validates the result. For a textbook, the detail is the value: the reader must be able to reproduce the result independently.",
 "Question: a 10-bit ADC has $V_{\\text{FS}}=3.3\\,\\text{V}$; what voltage corresponds to code $d=512$? Solution: $v = d \\cdot q = d \\cdot V_{\\text{FS}}/2^N = 512 \\cdot 3.3/1024 = 512 \\cdot 3.22\\,\\text{mV} = 1.65\\,\\text{V}$. Check: code $512 = 2^9$, so it is exactly half-scale, giving exactly half of $3.3\\,\\text{V}$, confirming $1.65\\,\\text{V}$ is correct and the arithmetic is consistent with the half-scale property.",
 ["A solved question maps givens to an answer through a named formula and a checked computation.",
  "Worked detail is the pedagogical value; it must let the reader reproduce the result.",
  "Checking the answer against a physical or symmetry bound validates the computation."]),

(30, "Viva Questions",
 "Viva questions probe conceptual understanding and the ability to justify a design decision. A strong answer states the principle, applies it to the specific case, and acknowledges the trade-off and its limits. The model of a good answer is $A = \\langle \\text{principle}, \\text{application}, \\text{trade-off}, \\text{limit} \\rangle$, not merely a fact.",
 "The trade-off is depth versus clarity. A deep answer that never names the governing principle is unfocused; a shallow answer that names a principle without applying it is unverified. The goal is a justified claim: the answer must connect the principle to the concrete situation and state where the reasoning breaks down.",
 "Q: Why use a cache in an embedded system with limited memory? A principle: the memory hierarchy exploits locality to reduce average access time. Application: the core's instruction and data accesses repeat, so a small cache captures the high-hit fraction. Trade-off: the cache consumes area and adds hit/miss latency. Limit: if the working set exceeds the cache, the hit rate falls and the cache's average-time benefit vanishes, so the cache size must match the measured locality.",
 ["A good viva answer states principle, application, trade-off, and limit.",
  "Depth must be anchored in a named principle; clarity requires stating the trade-off.",
  "Acknowledging where the reasoning breaks down is part of a complete answer."]),

(31, "RTOS foundations and real-time concepts",
 "A real-time system is one whose correctness depends not only on the logical result but on the time by which it is produced. A hard real-time task $\\tau$ with deadline $D$ is correct only if its response time $R \\le D$. The system is characterized by the task set $\\mathcal{T} = \\{\tau_i = (C_i, T_i, D_i, P_i)\\}$, where $C_i$ is worst-case execution, $T_i$ period, $D_i$ deadline, and $P_i$ priority.",
 "The central real-time trade-off is determinism versus average throughput. A non-preemptive scheduler gives simple, predictable execution but cannot meet short deadlines behind long tasks; preemptive priority scheduling meets short deadlines but introduces priority inversion and context-switch overhead. The utilization bound for rate-monotonic scheduling is $U \\le n(2^{1/n}-1)$, a quantitative test for schedulability of periodic tasks.",
 "Two periodic tasks: $\\tau_1 = (C_1=2, T_1=5, D_1=5)$ and $\\tau_2 = (C_2=2, T_2=8, D_2=8)$. Utilization $U = 2/5 + 2/8 = 0.4 + 0.25 = 0.65$. The RM bound for $n=2$ is $2(2^{1/2}-1) = 2(0.414) = 0.828$. Since $U = 0.65 < 0.828$, the task set is RM-schedulable, and the deadlines will be met under rate-monotonic priority assignment.",
 ["Real-time correctness is a deadline property: response time must not exceed the deadline.",
  "Determinism and throughput trade off; the scheduling policy sets the predictability profile.",
  "Utilization bounds give a quantitative, pre-deployment schedulability test."]),

(32, "RTOS architecture and selection",
 "An RTOS architecture provides the services $\\mathcal{S} = \\{$task management, synchronization, inter-task communication, timing$\\}$, implemented as a kernel that manages the task set $\\mathcal{T}$ on a hardware platform $H$. Architectural correctness requires that kernel service overhead $O_s$ be bounded and accounted in every task's worst-case execution time $C_i' = C_i + O_s$.",
 "The trade-off is service richness versus overhead and determinism. A full-featured RTOS offers queues, semaphores, and IPC but adds per-call overhead and complex, hard-to-bound code paths; a bare-metal scheduler is minimal and fully analyzable but lacks abstractions, increasing development effort. Selection balances the analysis cost of the kernel's overhead against the productivity gain of its services.",
 "An RTOS adds $O_s = 0.1\\,\\text{ms}$ per system call. A task with $C=1\\,\\text{ms}$ performing 3 system calls has $C' = 1 + 3(0.1) = 1.3\\,\\text{ms}$. With period $T=5\\,\\text{ms}$, utilization rises from $1/5 = 0.20$ to $1.3/5 = 0.26$; the $30\\%$ increase in effective utilization must still fit the schedulability bound, or the kernel's overhead alone can render a feasible design infeasible.",
 ["An RTOS is a kernel providing task, sync, IPC, and timing services over a platform.",
  "Service richness trades against deterministic overhead, which must enter every WCET.",
  "RTOS selection is an analysis of whether the kernel's bounded overhead fits the timing budget."]),

(33, "System architecture, thread creation and management",
 "Thread management provides the primitives create, terminate, suspend and resume, that map application tasks onto kernel threads. A thread is $\\tau = (PC, SP, \\text{registers}, \\text{state}, \\text{priority})$; the scheduler's job is a state-transition function on the set of threads. Correct management requires that thread states and priorities be consistent and that context-switch cost $t_{cs}$ be bounded.",
 "The trade-off is concurrency versus overhead and complexity. More threads increase parallelism and responsiveness but multiply context-switch cost and synchronization complexity. The design must bound the number of threads by the available stack memory and the context-switch budget; excessive thread count exhausts RAM and degrades determinism.",
 "Each thread needs a stack of $S=2\\,\\text{KB}$. A system with 16 threads needs $16 \\times 2 = 32\\,\\text{KB}$ of stack. If the MCU has $32\\,\\text{KB}$ total RAM, all RAM is consumed by stacks, leaving none for data. Reducing to 8 threads halves stack use to $16\\,\\text{KB}$, freeing $16\\,\\text{KB}$ for application data, at the cost of less concurrency. Context-switch cost $t_{cs}$ is incurred on every preemption; a task preempted $n$ times per period adds $n \\cdot t_{cs}$ to its effective execution.",
 ["Thread management maps tasks to kernel threads via create/terminate/suspend/resume.",
  "Concurrency trades against stack memory and context-switch overhead.",
  "Thread count must be bounded by available stack RAM and the context-switch budget."]),

(34, "Scheduling and timing analysis",
 "Scheduling assigns the CPU to tasks over time. For preemptive fixed-priority scheduling, the response time of task $\\tau_i$ satisfies the recurrence $R_i = C_i + \\sum_{j \\in \\text{hp}(i)} \\lceil R_i / T_j \\rceil C_j$, where $\\text{hp}(i)$ are higher-priority tasks. The task is schedulable iff $R_i \\le D_i$ for all $i$; the worst case occurs when all higher-priority tasks release simultaneously with $\\tau_i$.",
 "The trade-off is priority design versus analysis complexity. Priority-inheritance or priority-ceiling protocols eliminate priority inversion but add overhead; dynamic priority (e.g., earliest-deadline-first) is optimal for preemptive uniprocessor scheduling but has unbounded analysis cost and implementation overhead. The analysis must use worst-case execution times; optimistic estimates yield false schedulability.",
 "Two tasks: $\\tau_1 = (C_1=1, T_1=3, D_1=3)$ higher priority, $\\tau_2 = (C_2=1, T_2=6, D_2=6)$. For $\\tau_2$: $R_2 = C_2 + \\lceil R_2/T_1 \\rceil C_1 = 1 + \\lceil R_2/3 \\rceil \\cdot 1$. Iterate: $R_2 = 1 + \\lceil 1/3 \\rceil = 2$; $R_2 = 1 + \\lceil 2/3 \\rceil = 2$; converged at $R_2 = 2 \\le D_2 = 6$. For $\\tau_1$: $R_1 = C_1 = 1 \\le 3$. Both meet deadlines; the response-time analysis confirms schedulability exactly, without relying on the utilization bound alone.",
 ["Response-time analysis via the recurrence $R_i = C_i + \\sum \\lceil R_i/T_j \\rceil C_j$ is the exact schedulability test.",
  "Priority protocols trade overhead against inversion freedom; analysis must use worst-case times.",
  "Iterative convergence of the recurrence yields the exact worst-case response time."]),

(35, "Synchronization: critical sections, mutexes and semaphores",
 "Synchronization protects shared resources from concurrent access. A critical section is a code region accessing a shared resource; mutual exclusion requires that at most one thread executes it at a time. A mutex provides owned locking (a thread must own the lock to release it); a semaphore provides counting synchronization. The critical requirement is absence of deadlock: the lock-ordering graph must be acyclic.",
 "The trade-off is mutual exclusion strength versus priority inversion and overhead. Disable-interrupts is the strongest but longest blocking; a mutex with priority inheritance bounds inversion but adds overhead; a semaphore is lighter but does not inherently prevent deadlock. Priority inversion occurs when a low-priority task holds a lock needed by a high-priority task, blocking the high-priority task behind the low one indefinitely without inheritance.",
 "Thread L (low) locks mutex M, then thread H (high) preempts and blocks on M. Without priority inheritance, H waits for L to finish, but if a medium-priority thread M preempts L, H is blocked indefinitely behind M — unbounded priority inversion. With priority inheritance, L temporarily inherits H's priority, runs to completion, releases M, and H resumes, bounding the inversion to L's remaining critical-section time.",
 ["Mutual exclusion requires that the lock-ordering graph be acyclic (no deadlock).",
  "Locking strength trades against priority inversion and overhead.",
  "Priority inheritance/ceiling protocols bound priority inversion to the critical-section time."]),

(36, "Message queues, pipes and event signalling",
 "Inter-task communication passes data or events between tasks. A message queue is a FIFO buffer $\\mathcal{Q}$ of capacity $N$; a producer enqueues and a consumer dequeues. A pipe is a unidirectional channel; event signalling is a non-carrying notification. Correct communication requires that producers never exceed the queue capacity and that consumers never read an unready item, with blocking or overflow defined by the semantics.",
 "The trade-off is data carrying versus overhead and backpressure. A queue carries data with copy overhead and requires capacity management; a pipe is lighter but unidirectional; a signal carries no data and is the lightest but cannot convey state. Queues provide backpressure (producer blocks when full) that bounds memory use but can stall the producer; signals avoid stalling but lose information if the consumer is not ready.",
 "A queue of capacity $N=8$ messages, each $4\\,\\text{B}$, uses $32\\,\\text{B}$. A producer at $1000\\,\\text{msg/s}$ and a consumer at $800\\,\\text{msg/s}$: the queue fills at $200\\,\\text{msg/s}$, reaching capacity in $8/200 = 0.04\\,\\text{s}$. After that, the producer blocks (backpressure), throttling it to $800\\,\\text{msg/s}$ — the desired rate matching. The queue's bounded size prevents unbounded memory growth and naturally rate-matches producer to consumer.",
 ["Queues carry data with backpressure; signals notify without carrying state.",
  "Carrying capacity trades against overhead and the need for backpressure.",
  "Bounded queues provide natural rate-matching and memory-use control."]),

(37, "Interrupts, timers and RTOS integration",
 "Interrupts are asynchronous events that preempt the running task to invoke an interrupt service routine (ISR). An ISR must be short and must not block; long work is deferred to a task. Timer integration provides periodic wakeups. Correct integration requires that ISR execution $C_{\\text{isr}}$ be bounded and that the ISR's priority preempts only the intended tasks, with the interrupt latency $L = t_{\\text{detect}} + t_{\\text{dispatch}}$ accounted in timing analysis.",
 "The trade-off is responsiveness versus determinism and complexity. High interrupt priority gives fast response but can preempt critical tasks and fragment execution; low priority reduces responsiveness. Deferring work from the ISR to a task bounds ISR time but adds task-scheduling latency. The design must balance ISR length against response-time requirements.",
 "An ISR with $C_{\\text{isr}} = 5\\,\\mu\\text{s}$ and detection/dispatch latency $L = 2\\,\\mu\\text{s}$ gives a total interrupt response of $7\\,\\mu\\text{s}$. If the system requires a $10\\,\\mu\\text{s}$ response budget, the ISR fits. But if the ISR also does a $50\\,\\mu\\text{s}$ computation, the response is $57\\,\\mu\\text{s}$, violating the budget. Deferring the $50\\,\\mu\\text{s}$ to a task keeps the ISR at $7\\,\\mu\\text{s}$ (within budget) but adds task-scheduling latency to the computation, which must be analyzed separately.",
 ["An ISR must be short and non-blocking; long work belongs in a task.",
  "Interrupt priority trades responsiveness against preemption determinism.",
  "Interrupt latency must be bounded and entered into the worst-case timing analysis."]),

(38, "RTOS design example: multisensor control node",
 "A multisensor control node runs concurrent sensing, processing, and actuation tasks. The task set $\\mathcal{T}$ has a periodic sensor task, a processing task triggered by the sensor, and an actuator task. The design must assign priorities, choose synchronization, and verify that the worst-case response of each task meets its deadline via response-time analysis.",
 "The trade-off is concurrency versus analysis and overhead. Running each sensor/actuator as a task gives clean isolation and responsiveness but multiplies context switches and synchronization; a single super-loop is simpler and more deterministic but less responsive. The RTOS design must justify each task's existence by a deadline and bound its synchronization cost.",
 "Three tasks: $\\tau_s = (C=0.5, T=10)$ sensor, $\\tau_p = (C=2, T=10)$ processing, $\\tau_a = (C=0.3, T=20)$ actuator. Utilization $U = 0.5/10 + 2/10 + 0.3/20 = 0.05+0.2+0.015 = 0.265$. Assign priorities by rate: $\\tau_s$ highest, then $\\tau_p$, then $\\tau_a$. Response of $\\tau_p$: $R_p = 2 + \\lceil R_p/10 \\rceil(0.5)$. Iterate: $R_p = 2 + \\lceil 2/10\\rceil 0.5 = 2.5$; $R_p = 2 + \\lceil 2.5/10\\rceil 0.5 = 2.5$; converged. $R_p = 2.5 \\le 10$, so the processing deadline is met with margin.",
 ["A multisensor RTOS design assigns tasks, priorities, and synchronization, then verifies deadlines.",
  "Concurrency trades against context-switch and synchronization overhead.",
  "Response-time analysis, not intuition, confirms each task meets its deadline."]),

(39, "Module 3 worked problems and review",
 "Module 3 problems apply scheduling and synchronization analysis to concrete task sets. The method is consistent: extract each task's $C, T, D$, choose a scheduling policy, compute response times, and check deadlines. The review consolidates the principles so that the same procedure applies regardless of the specific task parameters.",
 "The trade-off in problem design is pedagogical clarity versus realism. A clean problem isolates one principle; a realistic problem combines several, testing integration. Both are needed: isolated problems build the analytical skill, and integrated problems test whether the skill is applied coherently under combined constraints.",
 "Given $\\tau_1=(C=2,T=4,D=4)$, $\\tau_2=(C=3,T=10,D=10)$ under RM. $U = 2/4+3/10 = 0.5+0.3 = 0.8$. RM bound for $n=2$ is $0.828$; $0.8 < 0.828$ suggests schedulable, but the bound is sufficient not necessary. Exact analysis: $R_1 = 2 \\le 4$. $R_2 = 3 + \\lceil R_2/4 \\rceil 2$. Iterate: $R_2 = 3+2=5$; $R_2 = 3 + \\lceil 5/4\\rceil 2 = 3+4 = 7$; $R_2 = 3 + \\lceil 7/4\\rceil 2 = 3+4 = 7$; converged. $R_2 = 7 \\le 10$, so $\\tau_2$ meets its deadline and the set is schedulable, confirmed exactly.",
 ["Module 3 problems reduce to response-time analysis under a chosen policy.",
  "Isolated problems build skill; integrated problems test coherent application.",
  "The utilization bound is a quick sufficient test; exact response-time analysis is the authoritative check."]),

(40, "Distributed embedded architecture",
 "A distributed embedded architecture is a set of nodes $\\mathcal{N} = \\{n_1,\\dots,n_k\\}$ connected by a communication network $\\mathcal{G}$, where each node runs a local task set and nodes coordinate through messages. Distributed correctness requires that the communication satisfy latency bounds $L_{ij}$ and that the global behaviour, defined by the message-passing relation, satisfy the system specification.",
 "The trade-off is distribution versus coordination overhead. Distributing computation increases aggregate throughput and fault tolerance but adds communication latency, synchronization, and failure modes (message loss, node failure, partial failure). The design must bound end-to-end latency $L_{e2e} = \\sum \\text{(compute + comm)}$ and handle partial failure through replication or timeout.",
 "Two nodes coordinate a control loop. Local compute is $1\\,\\text{ms}$ each; the network adds $0.5\\,\\text{ms}$ each way. End-to-end latency for a request-response is $1 + 0.5 + 1 + 0.5 = 3\\,\\text{ms}$. If the control deadline is $4\\,\\text{ms}$, the distributed design meets it with $1\\,\\text{ms}$ margin. A single-node design would be $2\\,\\text{ms}$ (faster) but loses the fault-tolerance and throughput benefits; the distributed design's extra $1\\,\\text{ms}$ is the price of distribution.",
 ["Distributed correctness is a property of the message-passing relation over nodes.",
  "Distribution trades throughput and fault tolerance against communication latency and complexity.",
  "End-to-end latency must be bounded and compared to the deadline, not just local compute."]),

(41, "I2C bus: addressing, transactions and limits",
 "I2C is a two-wire (SDA, SCL) serial bus with multi-master arbitration. A transaction is a sequence of start, address, read/write, data, and stop conditions. Addressing uses a 7-bit (or 10-bit) device address; arbitration resolves multi-master contention by SDA line-wise, where a master that drives a 1 while the line is pulled low loses. The bus bandwidth is $B = f_{SCL} \\cdot \\frac{8}{10}$ (8 data bits plus start/stop overhead).",
 "The trade-off is simplicity versus speed and distance. I2C's open-drain design with pull-ups is simple and robust over short board-level distances, but the RC rise time limits speed and bus length. Capacitive load $C_b$ and pull-up $R_p$ set a time constant $\\tau = R_p C_b$; higher speed needs lower $R_p$, which increases current and reduces noise margin. The maximum data rate and bus capacitance are bounded by this RC limit.",
 "With $R_p=4.7\\,\\text{k}\\Omega$ and $C_b=100\\,\\text{pF}$, $\\tau = 4.7\\,\\text{k} \\times 100\\,\\text{pF} = 470\\,\\text{ns}$. For $f_{SCL}=100\\,\\text{kHz}$ (period $10\\,\\mu\\text{s}$), the rise time is a small fraction of the period and the bus is reliable. For $f_{SCL}=400\\,\\text{kHz}$ (period $2.5\\,\\mu\\text{s}$), $\\tau$ is a larger fraction, degrading the signal; reducing $R_p$ to $1\\,\\text{k}\\Omega$ lowers $\\tau$ to $100\\,\\text{ns}$ but raises steady-state current and lowers noise margin.",
 ["I2C arbitration is line-wise on SDA; transactions use start/address/data/stop conditions.",
  "Open-drain plus pull-up gives simple, robust short-distance communication at RC-limited speed.",
  "Speed, bus capacitance, and noise margin are coupled through the pull-up/RC trade."]),

(42, "SPI and serial communication interfaces (SCI)",
 "SPI is a synchronous, full-duplex, master-slave serial bus with a clock (SCLK), two data lines (MOSI, MISO), and a chip-select per slave. The master generates SCLK and shifts one bit per clock, so throughput is $B = f_{SCLK} \\cdot \\frac{n}{n}$ (one bit per clock, $n$ bits per transaction). SCI (UART) is asynchronous, framing each byte with start/stop bits, giving $B = f_{\\text{baud}} / (10 \\text{ or } 11)$ bits per baud.",
 "The trade-off is speed and simplicity versus pin count and wiring. SPI is fast and simple but uses one chip-select pin per slave and a shared clock; SCI needs no clock but is slower and requires matching baud rates. SPI's synchronous nature gives predictable timing; SCI's asynchronous nature requires baud-rate synchronization and is robust to no shared clock but slower.",
 "SPI at $f_{SCLK}=10\\,\\text{MHz}$ transfers $10\\,\\text{Mbit/s}$ = $1.25\\,\\text{MB/s}$. A UART at $115{,}200\\,\\text{baud}$ with 10 bits per byte transfers $11{,}520\\,\\text{B/s}$ = $11.5\\,\\text{KB/s}$, about 100 times slower. SPI suits on-board high-speed sensor/memory access; UART suits board-to-board or terminal links where a clock line is undesirable. The choice reflects the speed-versus-wiring trade.",
 ["SPI is synchronous full-duplex (bit per clock); SCI/UART is asynchronous (start/stop framing).",
  "SPI trades pin count for speed; SCI trades speed for simpler wiring without a clock.",
  "Synchronous timing is predictable; asynchronous needs baud-rate matching but no clock line."]),

(43, "CAN bus: arbitration, frames and fault handling",
 "CAN is a differential, multi-master serial bus using bit-wise arbitration on a dominant/recessive level. A frame has an arbitration field (identifier), a data field, and a CRC. A transmitting node that reads a recessive bit while it sent dominant loses arbitration and backs off. The bus is fault-tolerant: a node can detect and isolate its own faults, and the bus remains functional if a node fails.",
 "The trade-off is deterministic arbitration versus bandwidth. CAN's arbitration gives deterministic, collision-free access ordered by identifier priority, but the arbitration field consumes bandwidth. The payload is limited (up to 8 bytes standard), trading message size for the arbitration overhead. Fault handling adds diagnostics and the ability to shut down a faulty node, at the cost of protocol complexity.",
 "Two nodes transmit simultaneously. Node A's identifier starts with a dominant bit, node B's with a recessive bit. On the first bit, B sees dominant on the bus while sending recessive, so B loses arbitration and backs off; A continues and completes its frame. This bit-wise arbitration is collision-free and deterministic: the higher-priority (lower identifier) frame always wins, with no time lost to collisions, at the cost of the identifier consuming bus time.",
 ["CAN arbitration is bit-wise dominant/recessive, giving collision-free priority-ordered access.",
  "Arbitration determinism trades against bandwidth (the identifier field overhead).",
  "Built-in fault detection and node isolation give CAN its robustness in safety-critical use."]),

(44, "Ethernet, TCP/IP and Internet-connected embedded systems",
 "An Internet-connected embedded system implements a TCP/IP stack: link (Ethernet), IP (routing), TCP (reliable transport), and application layers. Correctness requires that packets be framed, addressed, routed, and that TCP guarantee reliable, in-order delivery via sequence numbers and acknowledgments. The end-to-end latency is $L_{e2e} = L_{\\text{wire}} + L_{\\text{queue}} + L_{\\text{proc}} + L_{\\text{retrans}}$.",
 "The trade-off is connectivity and reliability versus resource cost and latency. Full TCP/IP gives robust, Internet-standard connectivity but is memory- and compute-intensive; a lightweight protocol (UDP, or a custom stack) is cheaper and lower-latency but sacrifices reliability guarantees. The embedded stack must be sized to the MCU's RAM and the application's latency budget.",
 "A TCP connection over Ethernet with a $1\\,\\text{KB}$ payload: wire propagation $L_{\\text{wire}}=2\\,\\text{ms}$, queueing $L_{\\text{queue}}=1\\,\\text{ms}$, processing $L_{\\text{proc}}=3\\,\\text{ms}$. With TCP's acknowledgement and no retransmission, $L_{e2e} = 6\\,\\text{ms}$. If the link is lossy and a retransmission occurs, $L_{e2e}$ increases by the RTT (~$4\\,\\text{ms}$) to $10\\,\\text{ms}$. UDP would avoid the retransmission latency but loses the reliability guarantee, a trade the application must accept explicitly.",
 ["TCP/IP provides layered, reliable, Internet-standard connectivity via framing, routing, and ACKs.",
  "Connectivity and reliability trade against memory, compute, and latency.",
  "The stack must be sized to MCU resources and the application's latency budget."]),

(45, "USB 2.0: host, device and transfer types",
 "USB 2.0 defines a four-wire bus (VBUS, GND, D+, D-) with a host that schedules transactions to devices. Four transfer types — control, bulk, interrupt, and isochronous — trade reliability, latency, and bandwidth. A transaction's throughput depends on the transfer type and the bus's bit rate (480 Mb/s high-speed, 12 Mb/s full-speed, 1.5 Mb/s low-speed).",
 "The trade-off is bandwidth versus guaranteed delivery and latency. Bulk transfers use error checking and retransmission for reliable data but have unbounded latency; isochronous transfers guarantee bandwidth and bounded latency but do not retransmit (dropping on error); interrupt transfers give bounded latency for small, infrequent data; control transfers handle configuration. The choice matches the device's data character to the transfer semantics.",
 "A high-speed device at $480\\,\\text{Mb/s}$: bulk transfer achieves near-peak reliable throughput (good for a printer or mass-storage device); isochronous transfer reserves a fixed bandwidth with bounded latency (good for audio/video, which cannot tolerate retransmission delay but can tolerate occasional errors). Using bulk for audio would risk latency spikes from retransmissions; using isochronous for file storage would waste the retransmission guarantee the data needs.",
 ["USB transfer types (control, bulk, interrupt, isochronous) trade reliability, latency, and bandwidth.",
  "The transfer type must match the data's character: reliability, latency, or bandwidth priority.",
  "USB 2.0's three speeds and four transfer types form a design space matched to device needs."]),

(46, "Bluetooth and Zigbee wireless networks",
 "Bluetooth and Zigbee are short-range wireless protocols operating in the 2.4 GHz ISM band. Bluetooth (IEEE 802.15.1) forms ad-hoc piconet with a master and up to 7 slaves; Zigbee (IEEE 802.15.4) forms a mesh network with low-power nodes. Correctness depends on channel access, addressing, and the network's routing/formation behaviour under the protocol's MAC.",
 "The trade-off is range/power versus data rate and latency. Zigbee emphasizes low power, large mesh networks, and low data rate (250 kb/s), giving long battery life and wide coverage; Bluetooth emphasizes higher data rate and voice/audio, at higher power. The choice reflects whether the application needs low-power, many-node mesh (Zigbee) or higher-throughput personal-area networking (Bluetooth).",
 "A Zigbee sensor network of 50 nodes, each reporting $100\\,\\text{B}$ every $10\\,\\text{s}$, needs aggregate $50 \\times 100\\,\\text{B} / 10\\,\\text{s} = 500\\,\\text{B/s} = 4\\,\\text{kb/s}$, well within Zigbee's $250\\,\\text{kb/s}$. The mesh topology routes around failed nodes, giving resilience. Bluetooth's piconet would suit a higher-rate audio link but its star topology and higher power make it poorly suited to a 50-node low-rate sensor mesh.",
 ["Bluetooth and Zigbee are 2.4 GHz short-range protocols with different topologies and design goals.",
  "Range, power, data rate, and latency form the wireless design trade.",
  "The protocol must match the application: low-power mesh (Zigbee) or higher-rate PAN (Bluetooth)."]),

(47, "Fieldbus: PROFIBUS DP and PA",
 "PROFIBUS is a fieldbus standard with two variants: DP (Decentralized Peripherals) for high-speed factory automation and PA (Process Automation) for intrinsically safe, long-distance process control. A PROFIBUS network is a master-slave (DP) or a broadcast/multi-master (PA) system over a RS-485 (DP) or IEC 61158-2 (PA) physical layer, with token-passing or polling MAC.",
 "The trade-off is speed versus distance and safety. DP runs at up to 12 Mb/s over short distances for fast cyclic I/O; PA runs at 31.25 kb/s over long distances with intrinsic safety (limited energy) for hazardous environments. The protocol's token-passing/polling gives deterministic cycle times; the speed/distance/safety triangle determines which variant fits.",
 "A factory cell with fast cyclic I/O uses DP at $1.5\\,\\text{Mb/s}$, achieving a cycle time of a few milliseconds over tens of meters. A process plant spanning kilometers with hazardous (gas) areas uses PA at $31.25\\,\\text{kb/s}$ with intrinsic safety, accepting the lower speed for the ability to run long distances and into explosive atmospheres. The same protocol family splits by the speed/distance/safety trade.",
 ["PROFIBUS DP and PA are fieldbus variants split by speed, distance, and safety requirements.",
  "Speed, distance, and intrinsic safety form the fieldbus design triangle.",
  "Token-passing/polling gives deterministic cycle times suited to real-time I/O."]),

(48, "Communication analysis and network performance",
 "Network performance analysis characterizes a network by its bandwidth $B$, latency $L$, jitter $J$, and reliability $R$. For a bus or network, the utilization is $U = \\lambda / \\mu$ where $\\lambda$ is the offered load and $\\mu$ the service rate; stability requires $U < 1$. End-to-end latency includes propagation, transmission, queueing, and processing components.",
 "The trade-off is throughput versus latency and determinism. Maximizing throughput (running the network near saturation, $U \\to 1$) minimizes aggregate time but makes latency unbounded and non-deterministic due to queueing. For real-time systems, operating at moderate utilization bounds queueing latency and jitter, sacrificing some throughput for predictability.",
 "A network with service rate $\\mu = 1000\\,\\text{msg/s}$ and offered load $\\lambda = 800\\,\\text{msg/s}$ has $U = 0.8$. Queueing theory (M/D/1) gives mean queueing delay $W_q = \\lambda / (2\\mu(\\mu - \\lambda)) = 800 / (2 \\cdot 1000 \\cdot 200) = 0.002\\,\\text{s} = 2\\,\\text{ms}$. At $\\lambda = 950\\,\\text{msg/s}$, $U = 0.95$ and $W_q = 950/(2 \\cdot 1000 \\cdot 50) = 0.0095\\,\\text{s} = 9.5\\,\\text{ms}$, a $4.75\\times$ latency increase for a $15\\%$ load increase, showing why real-time networks avoid saturation.",
 ["Network performance is bandwidth, latency, jitter, and reliability, governed by utilization stability.",
  "Throughput and determinism trade: near-saturation gains throughput but explodes latency.",
  "Queueing analysis quantifies the latency penalty of operating near capacity."]),

(49, "Hardware platform design, allocation and scheduling",
 "Hardware platform design allocates tasks to processing elements and communication to the network, producing a mapping $\\mathcal{M}: \\mathcal{T} \\rightarrow \\mathcal{PE} \\cup \\mathcal{N}$. The design must minimize a cost (area, power) subject to that each task's timing constraints are met on its allocated platform and that inter-task communication latency fits the schedule.",
 "The trade-off is resource efficiency versus schedulability and complexity. Packing tasks densely onto fewer processors minimizes area but increases utilization and risks missing deadlines; spreading tasks across more processors eases scheduling but increases area, power, and communication. The allocation must balance the platform cost against the timing margin each task requires.",
 "Two tasks, $\\tau_1=(C=3,T=10,D=10)$ and $\\tau_2=(C=3,T=10,D=10)$, on one processor: $U = 6/10 = 0.6$, and under RM each response is bounded, but the margin is thin. Allocating each to a separate processor gives each $U = 0.3$ with ample margin, at the cost of two processors' area and power. If the deadlines are hard and the margin analysis on one processor is tight, the two-processor allocation is justified by the timing requirement, not by throughput.",
 ["Platform design maps tasks to processors and communication to the network under timing constraints.",
  "Resource efficiency trades against schedulability: denser packing risks deadlines.",
  "The allocation decision must justify processor count by timing margin, not throughput alone."]),

(50, "Design example: elevator controller",
 "An elevator controller is a real-time system with sensor inputs (floor requests, position), motor control outputs, and scheduling of car movement and door operation. The task set $\\mathcal{T}$ includes a motion task, a scheduling/dispatch task, and sensor/input tasks, each with deadlines derived from passenger safety and responsiveness. Correctness requires that the dispatch and motion tasks meet deadlines under all request patterns.",
 "The trade-off is responsiveness versus safety and resource use. Aggressive scheduling minimizes waiting time but increases motor stress and energy; conservative scheduling is safe and efficient but slower. The design must separate safety-critical motion (hard deadlines, fail-safe behaviour) from convenience scheduling (soft deadlines), giving safety tasks higher priority and bounded response.",
 "A motion task must complete a floor transit within $T=10\\,\\text{s}$ with $C=1\\,\\text{s}$ of control work per transit, so utilization $U_{\\text{motion}} = 0.1$. A dispatch task scans requests every $1\\,\\text{s}$ with $C=0.1\\,\\text{s}$, $U_{\\text{dispatch}} = 0.1$. Total $U = 0.2$, leaving ample margin. Assigning motion higher priority ensures safety-critical control is never delayed by the softer dispatch task, a priority decision justified by the hard-versus-soft deadline distinction.",
 ["An elevator controller is a real-time system separating hard (safety) from soft (convenience) tasks.",
  "Responsiveness trades against safety, energy, and motor stress.",
  "Priority assignment follows deadline criticality: safety tasks preempt convenience tasks."]),

(51, "System design: requirements and architectural design",
 "System design begins with requirements $\\mathcal{R}$ (functional, performance, safety, constraints) and produces an architecture $\\mathcal{S}$ that satisfies them. The mapping is a function $\\mathcal{D}: 2^{\\mathcal{R}} \\rightarrow \\mathcal{S}$ such that every requirement $r$ is traceable to a design element and every element justifies its existence by a requirement. Architectural design decomposes the system into components and defines their interfaces.",
 "The trade-off is completeness versus feasibility. Enumerating every requirement produces a complete specification but risks over-constraining the architecture; a lean requirement set preserves design freedom but risks uncovered gaps. The design must balance requirement coverage against the architectural cost of satisfying each, with traceability ensuring no requirement is unaddressed.",
 "A system requires $R_1$: response $<10\\,\\text{ms}$; $R_2$: operate at $-20$ to $85\\,\\circ\\text{C}$; $R_3$: battery $>1$ year. The architecture selects a fast processor for $R_1$, industrial-grade components for $R_2$, and low-power modes for $R_3$. Each requirement maps to a design decision (traceability). If a requirement is unmet (e.g., the processor's cold-temperature performance), the architecture is revised, demonstrating that requirements drive, and are verified by, the architecture.",
 ["System design maps requirements to an architecture with full traceability.",
  "Completeness and feasibility trade: over-specification constrains, under-specification gaps.",
  "Every requirement must trace to a design element and vice versa."]),

(52, "Architectural design of a PBX system",
 "A PBX (Private Branch Exchange) is a telephone system that switches calls between internal extensions and the outside PSTN. Its architecture comprises a call-control processor, a switching fabric, line/trunk interfaces, and a management subsystem. The call state is a finite-state machine, and call correctness requires that the control logic satisfy the call-state transition specification for every signal sequence.",
 "The trade-off is capacity versus reliability and complexity. A centralized call-control processor is simple to reason about but becomes a single point of failure and a capacity bottleneck; a distributed, replicated control improves availability and capacity but adds synchronization and consistency complexity. The switching fabric must deliver the required aggregate call bandwidth.",
 "A PBX must support $N=100$ concurrent calls. Each call uses $64\\,\\text{kb/s}$ (DS0). The switching fabric must handle $100 \\times 64 = 6.4\\,\\text{Mb/s}$ aggregate. A single control processor handling call setup at, say, $1000$ setups/s with $C=1\\,\\text{ms}$ each has utilization $1.0$, at the limit; adding call-hold and feature processing would overload it, justifying either a faster processor or distributed control to meet capacity and availability.",
 ["A PBX's call control is a finite-state machine over line and trunk signals.",
  "Centralized control is simple but a bottleneck and single point of failure; distributed control trades complexity for capacity and availability.",
  "The switching fabric must deliver the aggregate bandwidth of all concurrent calls."]),

(53, "Architectural design of a set-top box",
 "A set-top box (STB) decodes broadcast/streamed video and audio and presents an interactive service. Its architecture comprises a tuner/demodulator, an MPEG decode pipeline, a CPU for application/UI, and I/O. Correctness requires that the decode pipeline sustain the real-time bitrate of the stream and that the application remain responsive within the resource budget.",
 "The trade-off is decoding throughput versus application capability and cost. A dedicated hardware decode pipeline guarantees real-time video but limits programmability; a software decode on a general CPU is flexible but must be fast enough to meet the real-time bitrate, consuming CPU that the application needs. The architecture balances hardware accelerators against CPU budget.",
 "A video stream at $8\\,\\text{Mbps}$ decoded in software requires roughly $8\\,\\text{Mb/s} / R$ MIPS, where $R$ is the decode efficiency. If software decoding consumes $400\\,\\text{MIPS}$ and the CPU delivers $600\\,\\text{MIPS}$, the application has $200\\,\\text{MIPS}$, a $33\\%$ budget. A hardware decode pipeline offloads the $400\\,\\text{MIPS}$, leaving the full $600\\,\\text{MIPS}$ for the application, at the cost of the accelerator's area and fixed function.",
 ["An STB's architecture balances a real-time decode pipeline against application CPU.",
  "Hardware decoding guarantees throughput but costs area; software decoding is flexible but consumes CPU.",
  "The decode throughput and application responsiveness must both fit the resource budget."]),

(54, "Architectural design of an ink-jet printer",
 "An ink-jet printer architecture comprises a print-head carriage, ink-delivery system, paper-feed mechanism, and a controller that rasterizes the page and timings the print. Correctness requires that the rasterization and carriage timing coordinate so that nozzles fire at the correct position and time, and that the ink-delivery maintains consistent drop volume.",
 "The trade-off is print speed versus resolution and reliability. Higher resolution requires more nozzles and finer drop control, increasing the data rate and timing precision; higher speed demands faster carriage motion, stressing the mechanics and requiring faster data delivery. The controller must sustain the data rate required by the chosen resolution and speed combination.",
 "A printer at $600\\,\\text{dpi}$ with an $8\\,\\text{inch}$-wide carriage: each line has $600 \\times 8 = 4800$ nozzle firings. At $100\\,\\text{lines/s}$ (speed), the data rate is $4800 \\times 100 = 480{,}000\\,\\text{firings/s}$. If each firing needs a control word, the controller must deliver $480{,}000\\,\\text{words/s}$, setting the bandwidth requirement. Doubling resolution to $1200\\,\\text{dpi}$ doubles this to $960{,}000\\,\\text{words/s}$, showing how resolution and speed drive the controller's bandwidth budget.",
 ["An ink-jet printer's controller must coordinate rasterization, carriage timing, and ink delivery.",
  "Print speed and resolution trade against the controller's data-rate budget and mechanics.",
  "The required firing rate sets the controller bandwidth for a given resolution and speed."]),

(55, "Architectural design of a laser printer",
 "A laser printer architecture comprises a laser/scanner unit, a photosensitive drum, and a charging, developing, transfer and fusing station, together with a controller that rasterizes the page and drives the laser timing. Correctness requires that the laser beam be modulated in sync with the drum rotation so that dots land at the correct positions, and that the fusing temperature be controlled for consistent print quality.",
 "The trade-off is print speed versus resolution and power. Higher resolution requires finer laser spot control and higher data rate; higher speed requires faster drum rotation and fusing, increasing power and mechanical stress. The controller must rasterize the page at the rate the drum's rotation and scan geometry require, and the fusing subsystem must deliver the required temperature within the paper's dwell time.",
 "A laser printer at $1200\\,\\text{dpi}$ printing $20\\,\\text{ppm}$: each line at $1200\\,\\text{dpi}$ over $8.5\\,\\text{in}$ has $1200 \\times 8.5 = 10{,}200$ pixels. At $20\\,\\text{ppm}$, a page is printed every $3\\,\\text{s}$, and a page has (say) $10{,}000$ lines, giving $10{,}000/3 \\approx 3333\\,\\text{lines/s}$, so the data rate is $10{,}200 \\times 3333 \\approx 34\\,\\text{Mpixels/s}$. The controller must sustain this rasterization rate, and the fusing heater must reach operating temperature within the $3\\,\\text{s}$ page interval.",
 ["A laser printer's controller rasterizes the page in sync with the drum and scanner geometry.",
  "Speed and resolution trade against rasterization data rate, fusing power, and mechanics.",
  "The rasterization rate and fusing dwell time set the controller and thermal budgets."]),

(56, "Architectural design of personal digital assistants (PDAs)",
 "A PDA is a portable, battery-powered system integrating a CPU, memory, display, input, and wireless communication. Its architecture must balance a responsive user interface against a severe power budget and thermal constraint. Correctness requires that the system remain responsive within its power-constrained operating modes and that data be preserved across sleep/wake cycles.",
 "The trade-off is capability versus battery life and form factor. A powerful CPU and large display give a rich UI but drain the battery quickly; aggressive power management (clock gating, sleep modes, low-power components) extends life but adds complexity and can hurt responsiveness. The architecture is a careful balance of compute capability against the energy per operation.",
 "A PDA has a $1000\\,\\text{mAh}$ battery. A full-speed CPU at $1\\,\\text{W}$ would drain it in $1000\\,\\text{mAh} \\times 3.7\\,\\text{V} / 1\\,\\text{W} \\approx 3.7\\,\\text{h}$. With clock gating and sleep modes reducing average power to $0.1\\,\\text{W}$ during idle and $0.5\\,\\text{W}$ during active use (average $0.2\\,\\text{W}$), battery life extends to $1000 \\times 3.7 / 0.2 \\approx 18.5\\,\\text{h}$. The power-management architecture is the dominant factor in battery life, more than raw CPU speed.",
 ["A PDA's architecture balances UI responsiveness against a severe power and thermal budget.",
  "Capability trades against battery life; power management is the dominant design lever.",
  "Average power, set by operating modes, determines battery life more than peak capability."]),

(57, "Comparative design review and system verification",
 "A comparative design review evaluates candidate architectures against the requirements and selects one. Verification then confirms that the selected design satisfies every requirement, formally $\\forall r \\in \\mathcal{R}: \\text{Design} \\models r$. The review is a structured comparison $\\mathcal{C}$ over criteria, and verification is the evidence that closes each requirement's traceability.",
 "The trade-off is review thoroughness versus schedule. A deep review of many candidates is thorough but time-consuming; a shallow review is fast but risks selecting an architecture that later fails verification. The review and verification are complementary: the review selects under uncertainty, and verification eliminates the residual uncertainty with concrete evidence, with the cost of a defect found in review versus verification reflecting the same exponential principle as the life cycle.",
 "Three architectures are reviewed on performance, power, cost, and risk (weights $0.3, 0.25, 0.25, 0.2$). Scores: A = $0.8, 0.7, 0.6, 0.7$; B = $0.7, 0.8, 0.7, 0.6$; C = $0.6, 0.9, 0.8, 0.5$. Weighted: A = $0.3(0.8)+0.25(0.7)+0.25(0.6)+0.2(0.7) = 0.70$; B = $0.3(0.7)+0.25(0.8)+0.25(0.7)+0.2(0.6) = 0.71$; C = $0.3(0.6)+0.25(0.9)+0.25(0.8)+0.2(0.5) = 0.71$. B and C tie; verification evidence (e.g., measured power) breaks the tie, confirming B, and closes each requirement's traceability.",
 ["A design review is a structured comparison; verification is the evidence that each requirement is met.",
  "Review thoroughness trades against schedule; the two are complementary, not substitutes.",
  "Ties in comparison are resolved, and requirements closed, by verification evidence, not by assumption."]),
]


def esc(s):
    return s


def make_page(num, title, formal, analysis, example, takeaways):
    lines = []
    lines.append(f"% Supplement: Deep Analysis for Chapter {num}")
    lines.append("% No printed folio -> excluded from the folio->physical link map automatically.")
    lines.append("\\setlength{\\leftskip}{40bp}\\setlength{\\rightskip}{40bp}")
    lines.append("\\noindent\\colorbox{123B59}{\\makebox[\\linewidth][l]{\\color{white}\\bfseries\\fontsize{9}{11}\\selectfont\\hspace{0.5em}CHAPTER %d \\,\\textbullet\\, DEEP ANALYSIS}}" % num)
    lines.append("\\vspace{0.4em}")
    lines.append("\\noindent{\\color[HTML]{0A1F33}\\bfseries\\fontsize{16}{19}\\selectfont %s}" % title)
    lines.append("\\vspace{0.2em}")
    lines.append("\\par\\noindent{\\color[HTML]{16B6B1}\\rule{\\linewidth}{1.2pt}}")
    lines.append("\\vspace{0.6em}")

    def section(header, body, box=False):
        if box:
            lines.append("\\noindent\\colorbox{16B6B1}{\\makebox[\\linewidth][l]{\\color{white}\\bfseries\\fontsize{9}{11}\\selectfont\\hspace{0.5em}%s}}" % header)
        else:
            lines.append("\\noindent{\\color[HTML]{123B59}\\bfseries\\fontsize{10}{12}\\selectfont %s}" % header)
        lines.append("\\vspace{0.25em}")
        lines.append("\\noindent{\\fontsize{8.5}{11}\\selectfont\\color[HTML]{1D2A36}%s}" % body)
        lines.append("\\vspace{0.5em}")

    section("FORMAL MODEL", formal)
    section("ANALYSIS", analysis)
    section("WORKED EXAMPLE", example, box=True)
    lines.append("\\noindent{\\color[HTML]{123B59}\\bfseries\\fontsize{10}{12}\\selectfont KEY TAKEAWAYS}")
    lines.append("\\vspace{0.25em}")
    items = "".join("\\item %s\\n" % t for t in takeaways)
    lines.append("\\noindent{\\fontsize{8.5}{11}\\selectfont\\color[HTML]{1D2A36}")
    lines.append("\\begin{itemize}\\itemsep2pt")
    lines.append(items)
    lines.append("\\end{itemize}}")
    lines.append("\\clearpage")
    return "\n".join(lines) + "\n"


def main():
    os.makedirs(OUTDIR, exist_ok=True)
    for num, title, formal, analysis, example, takeaways in CHAPTERS:
        path = os.path.join(OUTDIR, "page-s%02d.tex" % num)
        with open(path, "w") as f:
            f.write(make_page(num, title, formal, analysis, example, takeaways))
    print("generated %d supplement pages" % len(CHAPTERS))


if __name__ == "__main__":
    main()
