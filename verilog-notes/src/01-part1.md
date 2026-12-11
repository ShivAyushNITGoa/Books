@@PART 1|Foundations|What Verilog is, why it is not a programming language, and the lexical and structural rules every later chapter depends on.

# 1. Verilog in Context

Verilog is a **hardware description language**: a notation for describing digital circuits so precisely that a program can either simulate the circuit's behaviour or synthesise a gate-level implementation of it. That dual purpose — the same text is both a simulation model and a blueprint — is the source of nearly everything distinctive about the language, including its rules, its idioms and its traps.

## 1.1 The two readings of a Verilog file

A Verilog source file is read in two very different ways depending on which tool is looking at it.

A **simulator** (Icarus Verilog, Verilator, Questa, VCS, Xcelium) treats the file as an executable model. It evaluates every `initial` and `always` block, advances a simulation clock through discrete time steps, applies delays, and reports the resulting signal values. In this reading, Verilog is an event-driven concurrent language with a scheduler.

A **synthesis tool** (Vivado, Quartus, Design Compiler, Genus, Yosys) treats the file as a specification of hardware. It does not "run" anything. It builds a dataflow graph from the expressions and infers storage elements from the assignment patterns, then maps that graph onto library cells or FPGA primitives. In this reading, Verilog is a structural constraint language with a synthesizable subset.

The two readings agree only if you write code that means the same thing in both. Code that uses `#10` delays, `initial` blocks, `fork/join` or `$display` is meaningful to the simulator and meaningless to the synthesiser — which either ignores it or rejects it. Code with an incomplete sensitivity list or an `if` without `else` may mean one thing to the simulator and another to the synthesiser. Chapters 27 and 28 are devoted to keeping the two readings aligned.

| Question | Simulator answers | Synthesis tool answers |
|---|---|---|
| What value does `q` have at 25 ns? | Yes | No concept of time |
| What hardware implements this? | Not its concern | Yes — gates, flops, RAMs |
| Is this block combinational or sequential? | Whatever the event schedule says | Whatever the assignment pattern implies |
| What happens on uninitialised signals? | `x` propagates | Undefined / don't-care |

> **Definition —** **RTL** (register-transfer level) is the style of Verilog in which behaviour is expressed as combinational logic between registers, with explicit clocks. It is the subset that both simulators and synthesis tools understand identically, and it is where virtually all industrial design work happens. Behavioural Verilog (arbitrary procedural code) and structural Verilog (explicit gate instances) are the other two levels of abstraction.

## 1.2 Why Verilog is not a programming language

Software executes statements one after another. Hardware has no "after". Every gate is powered at once, and the only thing that sequences events is the propagation of signals through combinational logic and the sampling of registers on clock edges. Verilog's syntax was borrowed from C to make it approachable, and that borrow is a trap: `if`, `for`, `while`, `{ }` and `= ` look identical while meaning something quite different.

| Software intuition | Verilog reality |
|---|---|
| Statements execute in order | Every `always`/`assign`/instance is concurrent; order within a block is procedural only |
| A variable holds a value you assigned | A wire is driven continuously by whatever drives it; a `reg` holds its value between procedural assignments |
| `for (i=0;i<N;i++)` iterates at run time | A `for` loop in synthesizable code is **unrolled**; it replicates hardware, it does not loop in time |
| `if` is a branch | `if` without `else` in a combinational block infers a **latch** |
| Function calls cost time | A `function` is inlined combinational logic; a `task` may consume time but is not a call stack |
| Variables are local by default | A `reg` assigned in an `always` block is a persistent state element |
| Floating point, dynamic memory | 4-state bits, fixed widths, statically sized memories |
| Concurrency requires threads | Concurrency is the default and is free |

The practical consequence: when writing Verilog, ask **"what hardware am I describing?"** before asking "what does this statement do?". If you cannot draw the circuit the line implies, the line is probably wrong.

## 1.3 Levels of abstraction

Verilog can describe the same circuit at several levels. Knowing which level you are writing at is the first skill.

| Level | Style | Typical constructs | Used for |
|---|---|---|---|
| Behavioural | Algorithmic, untimed | `initial`, `always`, loops, tasks | Testbenches, models, high-level exploration |
| RTL / dataflow | Combinational expressions + registers | `assign`, `always @*`, `always @(posedge clk)` | All synthesizable design |
| Structural | Explicit instances | module instances, gate primitives | Netlists, gate-level simulation, cell libraries |
| Switch level | Transistors | `nmos`, `pmos`, `cmos`, `tran` | Cell design, rarely used today |

A single file often mixes levels: an RTL module may instantiate a behavioural memory model and a structural I/O buffer. That is normal. What matters is that each *synthesizable* module is written in the RTL subset.

## 1.4 The design flow

The canonical ASIC/FPGA flow, and where Verilog enters it:

1. **Specification** — the behaviour the chip must have, in prose, tables and timing diagrams.
2. **Architecture** — block diagram, clock domains, bus widths, latency and throughput budgets.
3. **RTL design** — Verilog modules implementing the blocks. *This is where this note lives.*
4. **Simulation / verification** — testbenches drive the RTL and check responses; lint and formal tools check properties.
5. **Synthesis** — RTL plus a technology library plus timing constraints become a gate-level netlist.
6. **Place and route** (FPGA: implementation) — the netlist is mapped to physical resources and routed.
7. **Static timing analysis** — every path is checked against the clock period, with delays extracted from the layout.
8. **Gate-level simulation** — optional re-simulation of the netlist with back-annotated delays (SDF).
9. **Tape-out / bitstream** — GDSII to the foundry, or a bitstream to the FPGA.

Verilog appears at steps 3, 4, 5 and 8. Steps 6 and 7 consume the netlist and constraint files, which is why "fixing timing" in RTL is a different activity from "meeting timing" in the backend.

## 1.5 A first design, dissected

Here is a complete 8-bit adder with carry-in and carry-out, written the way production RTL looks.

```verilog "Eight-bit adder with carry (add8.v)"
module add8 (
    input  wire [7:0] a,
    input  wire [7:0] b,
    input  wire       cin,
    output wire [7:0] sum,
    output wire       cout
);

    // One extra bit of width so the carry is not truncated.
    wire [8:0] result = {1'b0, a} + {1'b0, b} + {{8{1'b0}}, cin};

    assign sum  = result[7:0];
    assign cout = result[8];

endmodule
```

Four things to notice, all of which are explained later:

- **Widths are explicit.** `result` is 9 bits because the sum of two 8-bit numbers needs 9. Had it been declared `wire [7:0]`, the carry would silently vanish (Chapter 6).
- **`{1'b0, a}`** zero-extends `a` to 9 bits by concatenation — a self-documenting alternative to relying on implicit extension rules.
- **`assign` is continuous**, not a one-time assignment. It re-evaluates whenever `a`, `b` or `cin` change.
- **Everything is a wire.** Nothing here stores state, so nothing is a `reg`. Outputs driven by `assign` are nets.

## 1.6 Simulation semantics in one page

Verilog's simulation model is an event-driven scheduler with a stratified event queue. Understanding four ideas is enough to predict almost any simulation result.

- **Time slots.** Simulation time advances in discrete slots. Within a slot, there are ordered regions: active events, then inactive events (`#0`), then non-blocking assignment updates, then the postponed region (`$strobe`, `$monitor`). This ordering is why `<=` and `=` can appear to disagree within one time step.
- **Events.** A change on a signal is an event. An `always @(...)` block wakes only when a listed event occurs, then runs to completion (or until a timing control) before yielding.
- **Delta cycles.** Zero-delay feedback between combinational blocks may require several "delta" passes within one time slot before values settle. A combinational loop will either settle or oscillate forever; the simulator's iteration limit is what stops it.
- **Determinism.** Different blocks may execute in any order within a slot. If the result depends on that order, your design has a **race** — a genuine bug, not a simulator quirk.

```verilog "A race in three lines — do not do this (race.v)"
reg a, b;

initial begin
    a = 0; b = 0;
    a = 1;
    b = a;        // reads the *new* a: b becomes 1
end

initial begin
    #0;
    $display("a=%b b=%b", a, b);   // value depends on scheduling order
end
```

> **Warning —** Race conditions in Verilog are not hypothetical. The classic industrial one is mixing blocking and non-blocking assignments to the same variable in different blocks: the result changes between simulators, between optimisation levels, and between RTL and gate-level simulation. The cure is stylistic, not technical: one driver per variable, `<=` in clocked blocks, `=` in combinational blocks.

## 1.7 What Verilog is good at, and what it is not

Verilog is compact, simulator-friendly, and universally supported. It also carries twenty-five years of backward compatibility, which means it permits code that no synthesiser accepts and code whose meaning depends on subtle scheduling rules.

| Strengths | Limitations |
|---|---|
| Concise, C-like syntax; small language | Weak type system: implicit width conversions hide bugs |
| Every tool speaks it | No assertions, classes, interfaces or coverage (that is SystemVerilog) |
| Excellent for gate-level and switch-level models | Parameterisation is clumsy compared with VHDL generics |
| Mature, fast simulators | Verilog-2005 is frozen; new work happens in IEEE 1800 |

Most new industrial RTL is written in the *synthesizable subset of SystemVerilog*, which is a superset of Verilog-2001 (Chapter 32). Learning Verilog first remains the right order: SystemVerilog's design features are refinements of Verilog concepts, and the vast majority of existing IP you will read is Verilog.

> **Tip —** When you meet a new Verilog file, read it in this order: module header (ports and parameters), clock and reset structure, state elements, then combinational logic. That order mirrors how the hardware is built, and it makes an unfamiliar 800-line module tractable in ten minutes.

# 2. Language Standards and What Changed

Verilog has four standards. Knowing which one you are writing matters because tool support, keyword sets and even expression semantics differ.

## 2.1 The lineage

| Standard | Year | Common name | Defining additions |
|---|---|---|---|
| IEEE 1364-1995 | 1995 | Verilog-95 | First standardised Verilog; `module`/`endmodule`, `always`, `initial`, gate primitives, UDPs, `specify` |
| IEEE 1364-2001 | 2001 | Verilog-2001 | ANSI ports, `always @*`, `generate`, `localparam`, signed types and `>>>`, `$signed`, multidim arrays, `@*`, `config` |
| IEEE 1364-2005 | 2005 | Verilog-2005 | `$clog2`, `uwire`, `$fatal/$error/$warning/$info`, `timeunit`/`timeprecision`, `$asserton/off`, small fixes |
| IEEE 1800-2017 | 2017 | SystemVerilog | Superset: `logic`, `always_ff/comb`, interfaces, assertions, classes, coverage, UVM foundation |

SystemVerilog absorbed Verilog in 2009: IEEE 1800-2009 contains 1364-2005 verbatim as a subset. In practice "Verilog" now means either the 1364 subset or the classic-style RTL that happens to compile as SystemVerilog.

## 2.2 Verilog-2001: the changes that matter daily

Verilog-2001 is the dialect nearly all legacy RTL targets, and its improvements are the ones you will miss if you are forced to write Verilog-95.

**ANSI-style port declarations.** Instead of listing names in the header and declaring direction and type in the body, direction and type live in the header.

```verilog "Verilog-1995 style vs Verilog-2001 style"
// ---- Verilog-1995: header is just names -------------------------------
module fifo95 (clk, rst_n, din, dout);
    input        clk;
    input        rst_n;
    input  [7:0] din;
    output [7:0] dout;
    reg    [7:0] dout;      // needs a separate reg declaration
    // ...
endmodule

// ---- Verilog-2001: everything in the header ---------------------------
module fifo01 (
    input  wire       clk,
    input  wire       rst_n,
    input  wire [7:0] din,
    output reg  [7:0] dout
);
    // ...
endmodule
```

ANSI ports remove a whole class of bug (a port declared twice, or a direction that disagrees with the body) and make port lists copy-pasteable between modules. Use them.

**`always @*`.** The wildcard sensitivity list removes the risk of forgetting a signal, which is the classic simulation/synthesis mismatch. Before 2001 you had to write `always @(a or b or sel)` and keep it in sync by hand.

**`generate`, `genvar` and `localparam`.** Parameterised structural replication: ripple-carry adders, register arrays, decoder trees. `localparam` gives you module-private constants that cannot be overridden by instantiation (Chapter 14).

**Signed arithmetic.** `wire signed`, `reg signed`, `$signed`, `$unsigned`, signed literals (`8'sd5`) and the arithmetic shift `>>>`. Before 2001, only `integer` was signed, capping signed arithmetic at 32 bits.

**Indexed part-selects.** `data[base +: 8]` and `data[base -: 8]` let a variable base select a fixed-width slice — essential for register files and byte-lane muxes.

**Multi-dimensional arrays**, arrays of nets, and bit/part selects of array words.

**`automatic` tasks and functions**, so that recursion and re-entrant testbench code work.

**Initialisation in declarations.** `reg [7:0] count = 8'd0;` is defined as shorthand for an `initial` assignment — legal in simulation, and accepted by most FPGA tools as a power-up value, but ignored for ASIC synthesis.

## 2.3 Verilog-2005: the small, useful additions

- **`$clog2(n)`** — ceiling of log2, the standard way to size address and counter vectors: `localparam AW = $clog2(DEPTH);`. Before this, every design had its own `function integer clog2`.
- **`$fatal`, `$error`, `$warning`, `$info`** — severity-graded messages with proper simulator exit codes, replacing ad-hoc `$display("ERROR")`.
- **`timeunit`/`timeprecision`** — module-scoped time units, an alternative to the file-scoped `` `timescale ``.
- **`uwire`** — a net that may have exactly one driver; the compiler enforces it.
- **`$asserton`, `$assertoff`, `$assertkill`** — control of assertion checking, largely superseded by SystemVerilog.

```verilog "Sizing counters portably with $clog2 (fifo_params.v)"
module fifo_params #(
    parameter integer DEPTH = 16
) (
    input wire clk
);
    // 4 bits for depth 16: addresses 0..15
    localparam integer AW = (DEPTH > 1) ? $clog2(DEPTH) : 1;
    reg [AW-1:0] wr_ptr;
    // ...
endmodule
```

## 2.4 Portability rules that save pain

- Declare `` `default_nettype none `` at the top of every file you write. It turns a typo (`data_vaild`) into a compile error instead of a silent 1-bit net. Restore it with `` `default_nettype wire `` at the end if the file is included by legacy code.
- Do not rely on implicit width extension in arithmetic; size every intermediate explicitly.
- Avoid `casex` in synthesizable code; `casez` with explicit `?` is acceptable where priorities are intended (Chapter 10).
- Keep file names equal to module names, one module per file, and put the module's parameters first.
- Check whether your tool is in Verilog-2001 or SystemVerilog mode before using `logic`, `always_ff` or `unique`. Mixed-mode projects should use `.sv` extensions for the new files.

> **Gotcha —** `integer` is 32-bit signed and `time` is 64-bit unsigned in every compliant implementation, but `real` is 64-bit IEEE double and *not* synthesizable. Using `integer` for a loop variable in a `generate` loop is fine; using it to hold a datapath value silently truncates to 32 bits on wide designs.
