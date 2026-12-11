@@PART 5|Practice|What synthesis accepts, what code becomes what hardware, how timing is closed, and how Verilog relates to the languages around it.

# 27. The Synthesizable Subset

Every Verilog simulator accepts far more than any synthesis tool. The difference is not arbitrary: synthesis must map each construct onto gates, wires and storage elements, and constructs with no hardware meaning are rejected or ignored.

## 27.1 What synthesis accepts

| Construct | Synthesizable | Notes |
|---|---|---|
| `module`, ports, instances | Yes | Structural basis of everything |
| `parameter`, `localparam` | Yes | Elaboration-time constants |
| `assign` | Yes | Continuous assignment to a net |
| `always @(posedge clk)`, `always @*` | Yes | Flops and gates |
| `always @(a or b)` | Yes | But use `@*` |
| `if`, `case`, `casez` | Yes | `casex` is risky, `case` is safe |
| `for` with constant bounds | Yes | Unrolled |
| `while` with constant trip count | Tool-dependent | Prefer `for` |
| `function` (no timing) | Yes | Inlined |
| `task` (no timing) | Tool-dependent | Prefer functions in RTL |
| `generate` | Yes | Structural replication |
| Gate primitives | Yes | For netlists |
| UDPs, `specify`, `tran` | No (except as library cells) | Not for RTL |
| `initial` | No for ASIC; yes for FPGA power-up | Use reset |
| `#delays` | Ignored / error | Simulation only |
| `fork`/`join`, `wait`, `event` | No | Testbench only |
| `real`, `time`, `realtime` | No | Testbench only |
| `$display`, `$monitor`, file I/O | Ignored | Testbench only |
| `$readmemh`/`$readmemb` | Yes in FPGA, sometimes ASIC | Memory initialisation |
| `force`/`release`, `assign`/`deassign` on `reg` | No | Debug only |
| `===`, `!==` | No | Simulation only |
| `x`/`z` comparisons | No | Except tri-state pads |
| `while`/`forever` with runtime bounds | No | Cannot be unrolled |

> **Rule —** Write RTL as if describing registers, combinational logic between them, and the wires that connect them. If a construct does not map onto one of those three, it does not belong in synthesizable code.

## 27.2 The four RTL templates

Everything synthesizable is one of four templates. Learn them as templates, not as code.

```verilog "The four synthesizable templates (templates.v)"
// 1. CONTINUOUS ASSIGNMENT: combinational, one equation
assign y = a & b | c;

// 2. COMBINATIONAL ALWAYS: multi-step logic, no storage
always @* begin
    next_state = state;             // default: hold
    case (state)
        S_IDLE: if (start) next_state = S_RUN;
        S_RUN:  if (done)  next_state = S_IDLE;
        default: next_state = S_IDLE;
    endcase
end

// 3. SEQUENTIAL ALWAYS: storage, non-blocking, clock edge
always @(posedge clk or negedge rst_n)
    if (!rst_n) state <= S_IDLE;
    else        state <= next_state;

// 4. STRUCTURAL: instances and generate
generate
    for (i = 0; i < N; i = i + 1) begin : g
        // module instances here
    end
endgenerate
```

| Template | Sensitivity | Assignment | Infers |
|---|---|---|---|
| Continuous | — | `=` | Gates |
| Combinational `always` | `@*` | `=` | Gates (or a latch, if incomplete) |
| Sequential `always` | `posedge clk` (+ async reset) | `<=` | Flip-flops |
| Structural | — | — | Instances |

## 27.3 Constructs that silently do nothing

Some code is accepted and ignored, which is worse than an error because it looks like it worked:

```verilog "Ignored by synthesis: simulation-only decoration (ignored.v)"
module ignored (input wire clk, input wire d, output reg q);
    initial q = 1'b0;             // ASIC: ignored. FPGA: power-up value only.
    always @(posedge clk) begin
        q <= #1 d;                // the #1 is ignored
        $display("q=%b", q);      // ignored
    end
    // if (q === 1'bx) ...        // always false in hardware
endmodule
```

> **Warning —** `#1` inside an RTL clocked block is a common habit from simulation models. Synthesis ignores it, so the gate-level netlist has no such delay, and any testbench that depended on it now fails at gate level. Keep delays out of RTL entirely.

## 27.4 What "not synthesizable" really means

There are three distinct failure modes, and confusing them wastes time:

- **Rejected**: the tool stops with an error (`fork`/`join` in an RTL block, a `real` port, an `event` in a sensitivity list).
- **Ignored**: the tool accepts and drops it (`#delay`, `$display`, `initial` in ASIC flows) — dangerous, because the simulation result is not the hardware result.
- **Misinterpreted**: the tool builds something legal but different from your intent (an incomplete `if` becomes a latch; a `while` with a variable bound becomes an error or a fixed unroll).

When a design "works in simulation but not on the board", the cause is almost always the second or third category.

# 28. Synthesis Mapping: What Code Becomes What Hardware

Synthesis is pattern matching plus optimisation. Knowing the patterns lets you predict the hardware — and predict is the difference between designing and hoping.

## 28.1 Combinational patterns

| Code | Hardware |
|---|---|
| `assign y = sel ? a : b;` | 2:1 multiplexer |
| `case (sel) ... endcase` | Multiplexer or decoder |
| `if/else if` chain | Priority mux / priority encoder |
| `y[sel] = 1'b1;` | Decoder |
| `a + b` | Adder (ripple, lookahead or carry chain) |
| `a * b` with constant `b` | Shift-add network |
| `a * b` variable | Multiplier (DSP slice on FPGA) |
| `a / b`, `a % b` by variable | Divider — large, slow, often rejected |
| `a >> n` with variable `n` | Barrel shifter (log₂ stages of muxes) |
| `^a`, `&a` | XOR / AND reduction tree |
| `{a, b}` | Wire concatenation, no logic |
| `a == b` | Comparator (XNOR + AND tree) |
| Function call | Inlined combinational logic |

## 28.2 Sequential patterns

| Code | Hardware |
|---|---|
| `always @(posedge clk) q <= d;` | D flip-flop |
| `if (!rst_n) q <= 0;` with async reset | Flip-flop with asynchronous clear |
| `if (!rst_n) ...` with sync reset | Flip-flop with a mux on D |
| `if (en) q <= d;` | Flip-flop with enable (mux or clock enable) |
| `q <= q + 1;` | Counter |
| `q <= {q[6:0], d};` | Shift register |
| `case (state)` + state register | FSM |
| `mem[addr] <= d;` in a clocked block | RAM |
| `always @*` with an incomplete path | **Latch** (usually a bug) |

## 28.3 Latch inference table

| Pattern | Result |
|---|---|
| `if (c) y = a;` | Latch |
| `if (c) y = a; else y = b;` | Mux |
| `case (s)` without `default`, not all values covered | Latch |
| `y = 0; if (c) y = a;` | Mux (default first) |
| `case` with `default` | Mux |
| `if (c) y <= a;` in `always @*` | Latch with deferred update — never do this |

## 28.4 Resource sharing and optimisation

Synthesis tools perform three transformations worth understanding:

- **Resource sharing**: two `+` operations that are mutually exclusive (in different `case` arms) can share one adder. This is why an ALU written as a `case` costs one adder, not six.
- **Constant propagation and dead-code elimination**: unused logic disappears. If a signal does not reach an output or a memory, it does not exist in the netlist — so "I'll debug it later with a scope" does not work.
- **Retiming**: moving registers through combinational logic to balance paths. Some tools do this automatically; it changes the latency structure, so it must be enabled deliberately.

```verilog "Resource sharing in an ALU (sharing.v)"
// One adder, because the two additions are in mutually exclusive arms
always @* begin
    case (op)
        2'd0: y = a + b;
        2'd1: y = a - b;
        2'd2: y = a & b;
        default: y = a | b;
    endcase
end

// Two adders, because both evaluate every cycle
wire [7:0] s1 = a + b;
wire [7:0] s2 = c + d;
```

## 28.5 Memories, DSP and special resources

| Resource | Inference pattern | Notes |
|---|---|---|
| Block RAM | Clocked read inside one `always`, no reset on data | Chapter 17 |
| Distributed RAM | Asynchronous read of a small array | LUT-based, small |
| ROM | `case` or initialised array | Constant folding for small tables |
| DSP slice | `a * b` with a register on the input or output | FPGA: MAC structures |
| Carry chain | `a + b` with the right width | FPGA: dedicated carry logic |
| Shift register (SRL) | `q <= {q[N-2:0], d}` | FPGA can map to a dedicated shift primitive |

Vendor-specific primitives (`RAMB36`, `DSP48`, `ALTSHIFT_TAPS`) give exact control when inference is not enough. Use them at the boundary of a module, behind a generic interface, so the design remains portable.

## 28.6 Reading a synthesis report

| Section | What to look for |
|---|---|
| Elaborated hierarchy | Did every instance survive? |
| Inferred latches | Any entry is a bug unless intended |
| Inferred memories | Type and size — does it match the intent? |
| Multiple drivers | Always an error |
| Timing (pre-layout) | Rough Fmax estimate before place and route |
| Area | LUTs/flops/gates by module — where the cost is |
| Unconnected ports | Often a typo |
| Constant or unused signals | Dead code |

# 29. Timing, Constraints and Static Timing Analysis

Correct logic can still fail: if a signal arrives too late, the flop captures the wrong value. Timing analysis verifies that every path between registers meets the clock period.

## 29.1 Setup and hold

@@WAVE title="Setup and hold windows around a clock edge"
axis 0 6
clk: clk 2
d: sig 0=1 1.2=0 1.8=1 2.2=0 5=1 5.6=0

For a rising-edge flop:

- **Setup time (t_su)**: data must be stable this long *before* the edge.
- **Hold time (t_h)**: data must stay stable this long *after* the edge.

If the data changes inside that window, the flop may go metastable. In synchronous design the window is guaranteed by construction: the clock period is longer than the longest path delay, and the shortest path is longer than the hold requirement.

## 29.2 The timing equation

For a path from register A to register B:

```
arrival      = t_clk_to_q(A) + t_comb_max + t_setup(B)
slack        = T_clk - arrival - t_skew - t_uncertainty
```

If `slack >= 0` the path passes. The critical path is the one with the smallest slack, and its inverse gives the maximum clock frequency:

```
Fmax ≈ 1 / (t_clk_to_q + t_comb_max + t_setup + t_skew)
```

Practical consequences:

| To go faster | Do this |
|---|---|
| Reduce combinational depth | Add pipeline registers |
| Reduce fanout | Duplicate drivers, register outputs |
| Reduce the number of logic levels | Restructure the expression, use `case` instead of deep `if` chains |
| Keep signals local | Avoid routing a critical signal across the chip |
| Use dedicated resources | Carry chains for adders, DSP for multiplies, block RAM for memories |

## 29.3 Constraints (SDC)

Timing analysis needs to know what the clocks are and what the outside world looks like. That information lives in a Synopsys Design Constraints (SDC) file:

```tcl "A minimal constraint set (constraints.sdc)"
create_clock -name clk -period 10.0 [get_ports clk]        ;# 100 MHz
create_clock -name clk_fast -period 4.0 [get_ports clk2]   ;# 250 MHz

set_clock_uncertainty 0.15 [get_clocks clk]                ;# jitter + margin
set_input_delay  2.0 -clock clk [all_inputs]
set_output_delay 2.0 -clock clk [all_outputs]

# False paths: CDC synchroniser inputs, static configuration
set_false_path -from [get_ports async_in]
set_false_path -to   [get_cells -hier -filter "is_async_reg==true"]

# Multi-cycle path: a value that only needs to settle in 3 cycles
set_multicycle_path 3 -setup -from [get_cells slow_reg*] -to [get_cells capture_reg*]
```

| Constraint | Purpose |
|---|---|
| `create_clock` | Declares a clock and its period |
| `create_generated_clock` | Declares a derived clock (PLL output, divider) |
| `set_input_delay` / `set_output_delay` | Models the world outside the chip |
| `set_clock_uncertainty` | Jitter, skew margin, OCV |
| `set_false_path` | A path that is not timed (CDC, static config) |
| `set_multicycle_path` | A path allowed more than one cycle |
| `set_max_delay` / `set_min_delay` | Explicit bounds instead of a clock relationship |
| `set_driving_cell`, `set_load` | Electrical context for I/O timing |

An unconstrained clock is not analysed: the tool will happily report "timing met" for a design with no constraints, which means nothing.

## 29.4 Clock domains and CDC constraints

Crossings are not timed as normal paths — they are timed as *data* paths with a maximum delay, or excluded and protected by synchronisers:

```tcl
# Gray pointer crossing: constrain the datapath delay, not the clock relationship
set_max_delay -datapath_only -from [get_clocks clk_a] -to [get_clocks clk_b] 5.0

# Single-bit control crossing through a two-flop synchroniser
set_false_path -from [get_cells sync_2ff/meta_reg*]
```

`set_false_path` without a synchroniser is how CDC bugs get "fixed": the timing report goes green, and the design fails in the field. Every false path must correspond to a documented synchronisation structure.

## 29.5 Reading a timing report

```
Slack (VIOLATED) : -0.412ns
  Source:      u_core/alu/result_reg[7]/C
  Destination: u_core/state_reg[2]/D
  Path Group:  clk
  Path Type:   max (setup)
  Logic Levels: 14
```

Read it in this order: slack, path group, logic levels, then the ten worst contributing cells. Fourteen logic levels on a 10 ns clock suggests the expression is too deep — split it with a pipeline register rather than asking the synthesiser to try harder.

## 29.6 Timing closure in practice

- Fix the architecture, not the constraints. Adding margin to a failing clock does not make the logic faster.
- Pipeline the long paths; keep pipeline depth balanced across parallel paths.
- Register module outputs. It costs a cycle and makes every boundary timing-clean.
- Keep fanout below the tool's limit; high fanout (a reset, an enable) is a hidden timing cost — duplicate it or use a buffer tree.
- Do not let asynchronous resets fan out to thousands of flops without a synchroniser and a buffer plan.
- Re-run timing after every RTL change; a path that passed at 8 ns may fail at 10 ns.

# 30. Coding Guidelines and Lint

Style rules are not aesthetics. Each of the following exists because a real class of bug was traced back to its absence.

## 30.1 Structural rules

1. **One module per file**; the file name matches the module name.
2. **ANSI ports only**, one per line, grouped `clk`, resets, inputs, outputs.
3. **`default_nettype none`** at the top of every file.
4. **No implicit nets**; every signal declared before use.
5. **Parameters first**, then `localparam` derived from them.
6. **No `include` of files containing modules**; headers hold macros and constants only.

## 30.2 Clocking and storage rules

7. **One clock per `always` block**; no gated or derived clocks in logic.
8. **`<=` in every clocked block**, `=` in every combinational block; never both in one block.
9. **One driver per variable**; never assign the same signal in two blocks.
10. **Asynchronous assertion, synchronous release** for resets; one reset synchroniser per domain.
11. **No `initial` for logic**, except documented FPGA power-up values or memory contents.
12. **No `#` delays** in synthesizable code.

## 30.3 Combinational rules

13. **`always @*`**, never a hand-written sensitivity list.
14. **Default assignment at the top** of every combinational block; `else` on every `if`; `default` on every `case`.
15. **`case` rather than long `if` chains** for parallel selection.
16. **No `casex`**; use `casez` with explicit `?`.
17. **No combinational loops**; a block must never read a signal it drives.

## 30.4 Datapath rules

18. **Name every intermediate**, with the exact width it needs.
19. **Size arithmetic explicitly**; use `{1'b0, x}` or a wider intermediate to preserve carries.
20. **Keep signedness uniform**; cast with `$signed` everywhere or nowhere.
21. **Use `$clog2`** for counter and address widths.
22. **No variable division or modulo** in synth paths unless the tool supports it and the timing allows.

## 30.5 Naming and documentation

| Element | Convention | Example |
|---|---|---|
| Module | `lower_snake_case`, function first | `fifo_async`, `uart_tx` |
| Instance | `u_` prefix | `u_fifo`, `u_core0` |
| Active-low | `_n` suffix | `rst_n`, `cs_n` |
| Registered | `_q` or `_r` suffix | `data_q`, `valid_r` |
| Next-state | `_d` or `_next` suffix | `state_d` |
| Clock | `clk` plus domain | `clk_axi`, `clk_core` |
| Constant | `UPPER_SNAKE` | `MAX_BURST` |

```verilog "A well-documented module header (documented.v)"
//=============================================================================
// fifo_sync — single-clock FIFO with registered flags
//
//   Depth must be a power of two. Writes are ignored when full; reads are
//   ignored when empty. Read latency is one cycle.
//
//   Latency:     1 cycle from rd_en to dout
//   Throughput:  1 word per cycle
//   Reset:       asynchronous, active low
//=============================================================================
```

## 30.6 Lint in the workflow

| Stage | Check |
|---|---|
| Editor | Syntax, formatting, naming |
| Pre-commit | Lint (widths, latches, multiple drivers) |
| CI | Full lint plus simulation regression |
| Pre-synthesis | Review of synthesis warnings |
| Pre-tape-out | CDC, formal, DFT, timing |

> **Tip —** Configure lint to fail the build on *new* warnings rather than on all warnings. A legacy codebase with 400 warnings cannot be fixed in a day, but it can be stopped from growing.

## 30.7 Code review checklist

- Do all ports have declared widths and directions, and do instance connections match?
- Is every clocked block free of blocking assignments and multiple drivers?
- Is every combinational block complete (no latch possible)?
- Are all widths and signedness correct at every assignment?
- Are resets asynchronous-assert / synchronous-release and consistent per domain?
- Are there any CDC crossings, and does each one have a synchroniser?
- Is every parameter used, and is every hard-coded number explained?
- Does every `case` have a `default`, and does every FSM recover from an illegal state?
- Is there a testbench, and does it check rather than print?

# 31. FPGA versus ASIC, Libraries and IP

The same Verilog compiles for both targets, but the constraints, the resources and the failure modes differ.

| Aspect | FPGA | ASIC |
|---|---|---|
| Implementation | Configure LUTs, flops, BRAM, DSP | Place standard cells, route metal |
| Clocking | Global clock networks, PLL/MMCM | Clock tree synthesis (CTS) |
| Resets | Usually asynchronous, per domain | Often synchronous; global reset distribution costly |
| Memories | Block RAM inferred or instantiated | Compiled SRAM macros |
| `initial` blocks | Accepted for power-up values | Ignored |
| Tri-state | Only at I/O; internal tri-state becomes muxes | Allowed but discouraged on-chip |
| Timing closure | Iterative, tools re-place and re-route | Static, sign-off at multiple corners |
| Cost model | Fixed device, per-unit cheap | NRE huge, per-unit low |
| Latches | Avoid: they map to LUT feedback | Available as cells, still avoid |
| Debug | JTAG, logic analyser, ILA | Scan chains, DFT, prototypes |

## 31.1 FPGA-specific idioms

```verilog "Attributes for FPGA tools (fpga_attrs.v)"
(* ASYNC_REG = "TRUE" *) reg meta, sync;          // keep the synchroniser together
(* ram_style = "block" *)  reg [7:0] mem [0:1023]; // force BRAM inference
(* use_dsp = "yes" *)      reg [17:0] acc;         // force DSP mapping

// Xilinx: a dedicated output DDR register
// ODDR #(.DDR_CLK_EDGE("OPPOSITE_EDGE")) u_oddr (...);
```

Attributes are tool-specific pragmas: they do not change behaviour, they change implementation. Keep them in a small number of wrapper modules so the design remains portable.

## 31.2 ASIC-specific realities

- **Standard-cell libraries** define what a flop can do: async reset, sync reset, enable, scan. Writing logic that matches an available cell is smaller and faster than asking the tool to build it from gates.
- **Scan insertion** requires every flop to be scannable; test-mode logic is added by the tool, but resettable-only-by-`initial` designs break it.
- **Multi-corner timing** (slow/fast, hot/cold, low/high voltage) means a path can pass at one corner and fail at another.
- **Power** matters: clock gating is a first-class feature, and ungated clocks burn dynamic power everywhere.
- **DFT and BIST** are design requirements, not afterthoughts: memory BIST, scan chains, boundary scan.

## 31.3 IP integration

| IP type | Integration notes |
|---|---|
| Vendor primitives | Wrap in a portable module with a generic interface |
| Hard macros (PLL, SerDes) | Instantiate with fixed locations; constraints come with the IP |
| Encrypted IP | Simulation model plus synthesis black box; keep versions pinned |
| Open-source cores | Check the licence, the reset style, the clock count and the coding style before adopting |
| Your own reusable blocks | Parameterise, document latency and throughput, ship a testbench |

The single most common integration bug is a reset-polarity or clock-domain mismatch between IP blocks. Read the port list; do not assume `rst_n` is active low.

# 32. Verilog, SystemVerilog and VHDL

Verilog is the foundation; SystemVerilog is what most new design and nearly all verification uses; VHDL is the other IEEE language, still common in defence, aerospace and European industry.

## 32.1 Verilog to SystemVerilog

| Verilog | SystemVerilog | Why |
|---|---|---|
| `reg` / `wire` | `logic` | One type for single-driver signals |
| `always @(posedge clk)` | `always_ff @(posedge clk)` | Tool checks it infers flops |
| `always @*` | `always_comb` | Automatic sensitivity, latch check, time-0 execution |
| implicit latch | `always_latch` | States the intent explicitly |
| `parameter` in module body | `parameter` in header + `localparam` | Cleaner parameterisation |
| `[7:0] mem [0:255]` | `logic [7:0] mem [256]` | More array forms |
| `case` | `unique case` / `priority case` | Tool checks exhaustiveness |
| hand-rolled bundles | `interface` + `modport` | Fewer ports, checked directions |
| `$display` checks | `assert property` | Temporal assertions |
| integer constants | `typedef enum` | Named states with type checking |
| — | `class`, `rand`, `covergroup` | Verification methodology |

```verilog "The same module in both languages (compare_style.sv)"
// ---- Verilog-2001 ------------------------------------------------
module counter_v (
    input  wire       clk,
    input  wire       rst_n,
    output reg  [3:0] q
);
    always @(posedge clk or negedge rst_n)
        if (!rst_n) q <= 4'd0;
        else        q <= q + 4'd1;
endmodule

// ---- SystemVerilog -----------------------------------------------
module counter_sv (
    input  logic       clk,
    input  logic       rst_n,
    output logic [3:0] q
);
    always_ff @(posedge clk or negedge rst_n)
        if (!rst_n) q <= 4'd0;
        else        q <= q + 4'd1;
endmodule
```

`logic` is not a drop-in replacement for a multi-driver net: a signal with more than one driver must still be a `wire` (or `tri`). And `always_comb` executes once at time zero, which changes initialisation behaviour — usually for the better, occasionally in ways that surprise a converted testbench.

## 32.2 Verilog to VHDL

| Concept | Verilog | VHDL |
|---|---|---|
| Module | `module`/`endmodule` | `entity` + `architecture` |
| Ports | `input wire [7:0] a` | `a : in std_logic_vector(7 downto 0)` |
| Combinational | `assign` / `always @*` | concurrent signal assignment / process |
| Sequential | `always @(posedge clk)` | `process (clk) ... rising_edge(clk)` |
| Constant | `parameter` | `generic` |
| Type system | weak, implicit conversions | strong, explicit conversions |
| Libraries | none | `ieee.std_logic_1164`, `numeric_std` |
| Assertions | none (in 1364) | `assert` in the language |
| Verbosity | compact | verbose but explicit |

VHDL's strong typing catches width and signedness errors that Verilog silently accepts; Verilog's compactness makes datapaths quicker to write. Both synthesise to the same hardware, and mixed-language simulation is routine.

## 32.3 Migration strategy

1. Keep the same module boundaries; convert leaf modules first.
2. Replace `reg`/`wire` with `logic` only where there is one driver.
3. Replace `always @(posedge clk)` with `always_ff`, `always @*` with `always_comb`.
4. Move parameters into the header; use `localparam` for derived values.
5. Introduce `typedef enum` for state machines; keep the numeric encoding identical for a cycle-accurate comparison.
6. Add assertions at interfaces before changing anything else — they will catch conversion mistakes immediately.
7. Run the Verilog and SystemVerilog versions side by side in the same testbench until the outputs match cycle for cycle.

# 33. Putting It Together: A Complete Design Walkthrough

This chapter builds a UART transmitter end to end: specification, architecture, RTL, testbench, and the checks that make it trustworthy. It uses every idea in the note — parameters, a baud generator, an FSM, a shift register, handshakes, and a self-checking testbench.

## 33.1 Specification

- 8 data bits, no parity, 1 stop bit (8N1).
- Configurable clock frequency and baud rate.
- `start` pulse loads `data`; `busy` is high until the stop bit completes.
- Output idles high.
- The baud rate is produced by a counter, not by a divided clock.

## 33.2 Architecture

@@BLOCK title="UART transmitter datapath" spec="[baud tick gen~clk/baud] --> [FSM~IDLE START DATA STOP] --> [shift register~LSB first] --> [tx line~idle high]"

Clock rate 50 MHz, baud 115200 → 434 clocks per bit. The tick generator produces one pulse every 434 clocks; the FSM advances one bit per tick.

## 33.3 RTL

```verilog "UART transmitter (uart_tx.v)"
`default_nettype none

module uart_tx #(
    parameter integer CLK_HZ  = 50_000_000,
    parameter integer BAUD    = 115_200
) (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       start,       // one-cycle pulse
    input  wire [7:0] data,        // valid when start is high
    output wire       tx,          // serial output, idles high
    output reg        busy
);
    localparam integer CLKS_PER_BIT = CLK_HZ / BAUD;
    localparam integer CW           = $clog2(CLKS_PER_BIT);

    // ---- baud tick ---------------------------------------------------
    reg [CW-1:0] baud_cnt;
    reg          baud_tick;
    wire         tick_en = busy && (baud_cnt == CLKS_PER_BIT - 1);

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            baud_cnt  <= {CW{1'b0}};
            baud_tick <= 1'b0;
        end else if (!busy) begin
            baud_cnt  <= {CW{1'b0}};
            baud_tick <= 1'b0;
        end else if (tick_en) begin
            baud_cnt  <= {CW{1'b0}};
            baud_tick <= 1'b1;
        end else begin
            baud_cnt  <= baud_cnt + 1'b1;
            baud_tick <= 1'b0;
        end
    end

    // ---- FSM ---------------------------------------------------------
    localparam [1:0] S_IDLE  = 2'd0,
                     S_START = 2'd1,
                     S_DATA  = 2'd2,
                     S_STOP  = 2'd3;

    reg [1:0] state, next_state;
    reg [2:0] bit_idx;
    reg [7:0] shreg;

    always @(posedge clk or negedge rst_n)
        if (!rst_n) state <= S_IDLE;
        else        state <= next_state;

    always @* begin
        next_state = state;
        case (state)
            S_IDLE:  if (start) next_state = S_START;
            S_START: if (baud_tick) next_state = S_DATA;
            S_DATA:  if (baud_tick && bit_idx == 3'd7) next_state = S_STOP;
            S_STOP:  if (baud_tick) next_state = S_IDLE;
            default: next_state = S_IDLE;
        endcase
    end

    // ---- bit counter and shift register -------------------------------
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            bit_idx <= 3'd0;
            shreg   <= 8'h00;
        end else if (state == S_IDLE && start) begin
            shreg   <= data;          // load; LSB is transmitted first
            bit_idx <= 3'd0;
        end else if (state == S_DATA && baud_tick) begin
            shreg   <= {1'b0, shreg[7:1]};
            bit_idx <= bit_idx + 1'b1;
        end
    end

    // ---- output logic --------------------------------------------------
    // tx is a decode of the *current* state and the shift register, so each
    // bit occupies exactly one baud period and no bit is repeated or lost.
    assign tx = (state == S_START) ? 1'b0 :
                (state == S_DATA)  ? shreg[0] : 1'b1;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) busy <= 1'b0;
        else        busy <= (state != S_IDLE);
    end

endmodule
```

Five design decisions are worth naming: the baud generator is a tick, not a clock; the FSM is a three-block Moore machine; the shift register is separate from the output logic; `tx` is registered so the pin never glitches; and every parameter is a `localparam` derived from `CLKS_PER_BIT`.

## 33.4 Testbench

```verilog "Self-checking UART testbench (tb_uart_tx.v)"
`timescale 1ns / 1ps
`default_nettype none

module tb_uart_tx;
    localparam integer CLK_HZ  = 1_000_000;    // 1 MHz simulation clock
    localparam integer BAUD    = 100_000;      // 10 clocks per bit
    localparam integer CPB     = CLK_HZ / BAUD;
    localparam integer CLK_NS  = 1000;         // clock period in ns
    localparam integer BIT_NS  = CPB * CLK_NS; // one bit time

    reg        clk = 1'b0;
    reg        rst_n = 1'b0;
    reg        start = 1'b0;
    reg  [7:0] data = 8'h00;
    wire       tx, busy;
    integer    errors = 0;

    uart_tx #(.CLK_HZ(CLK_HZ), .BAUD(BAUD)) dut (
        .clk(clk), .rst_n(rst_n), .start(start),
        .data(data), .tx(tx), .busy(busy)
    );

    always #(CLK_NS/2) clk = ~clk;      // 1 MHz

    // Sample the line in the middle of each bit period
    task automatic expect_byte(input [7:0] value);
        integer i;
        reg [7:0] received;
        begin
            @(negedge tx);                 // start bit begins
            #(BIT_NS + BIT_NS/2);          // middle of the start bit
            if (tx !== 1'b0) begin
                $display("FAIL: start bit not low at %0t", $time);
                errors = errors + 1;
            end
            for (i = 0; i < 8; i = i + 1) begin
                #(BIT_NS);
                received[i] = tx;          // LSB first
            end
            #(BIT_NS);
            if (tx !== 1'b1) begin
                $display("FAIL: stop bit not high at %0t", $time);
                errors = errors + 1;
            end
            if (received !== value) begin
                $display("FAIL: received %h, expected %h", received, value);
                errors = errors + 1;
            end
        end
    endtask

    task automatic send_and_check(input [7:0] value);
        begin
            @(negedge clk);
            data  = value;
            start = 1'b1;
            @(negedge clk);
            start = 1'b0;
            expect_byte(value);            // runs while the byte shifts out
            wait (busy === 1'b0);
            @(negedge clk);
        end
    endtask

    initial begin
        $dumpfile("tb_uart_tx.vcd");
        $dumpvars(0, tb_uart_tx);

        repeat (5) @(posedge clk);
        rst_n = 1'b1;
        repeat (2) @(posedge clk);

        send_and_check(8'h55);
        send_and_check(8'hA3);
        send_and_check(8'h00);
        send_and_check(8'hFF);

        if (errors == 0) $display("PASS: UART transmitter verified");
        else             $display("FAIL: %0d error(s)", errors);
        $finish;
    end

    initial begin
        #10_000_000;
        $fatal(1, "timeout");
    end
endmodule
```

The testbench deliberately uses a 1 MHz clock with a 10-clock bit period, so the whole test runs in tens of microseconds while still exercising the real baud divider arithmetic.

## 33.5 Review

Read the design back against the checklist in Chapter 30:

- One clock, one reset style, one `always` per purpose — yes.
- All combinational paths complete, `case` has a `default` — yes.
- No latches: `tx` and `busy` are registered; `next_state` has a default — yes.
- Widths explicit, `Cw` from `$clog2` — yes.
- No CDC (single domain) — not applicable.
- Self-checking testbench with a timeout and a pass/fail summary — yes.

That is what a finished block looks like: small enough to read, complete enough to trust, and accompanied by a test that would catch a regression.

# 34. Interview and Exam Essentials

A compact question-and-answer pass over the ideas most often asked about, most often got wrong, and most useful to be able to explain out loud.

**1. What is the difference between `=` and `<=`?**
`=` evaluates and updates immediately, in order; `<=` evaluates immediately but updates at the end of the time step. Use `=` for combinational blocks and `<=` for clocked blocks.

**2. Is `reg` a register?**
No. `reg` is a variable assigned by procedural code. Whether it becomes a flip-flop depends on the block: `posedge clk` → flop, `@*` → gates, `initial` → nothing (ASIC).

**3. What is the difference between a latch and a flip-flop?**
A latch is level-sensitive and transparent while enabled; a flip-flop is edge-triggered. Latches appear accidentally when a combinational block does not assign its output on every path.

**4. How do you infer a latch deliberately?**
`always_latch` (SystemVerilog), or an `always @*` block with an incomplete assignment. In Verilog practice, never deliberately.

**5. Why does `(a + b) >> 1` lose the carry?**
Because the addition is performed at the width of the widest operand or the LHS — 8 bits — so the carry is discarded before the shift. Widen one operand: `({1'b0,a} + {1'b0,b}) >> 1`.

**6. When is an expression signed?**
Only when *all* its operands are signed. A single unsigned operand (including any unsized sized literal without `s`) makes the entire expression unsigned and switches to zero-extension.

**7. What does `always @*` not include?**
Signals read only inside called functions (in some tools) and signals on the left-hand side. It includes everything read in the block's own expressions and conditions.

**8. Why is `casex` dangerous?**
It treats `x` in the selecting expression as a wildcard, so an uninitialised or corrupt state silently matches an arm instead of failing.

**9. What are the three FSM blocks?**
State register (clocked, `<=`), next-state logic (combinational, `=`, default assignment), output logic (combinational or registered). Never mix responsibilities.

**10. Moore versus Mealy?**
Moore output depends only on state (safe, one cycle later); Mealy output depends on state and inputs (faster, glitch-prone).

**11. Why must a clocked block use non-blocking assignments?**
To model simultaneous flop updates: all right-hand sides see the values at the clock edge, so pipelines and register swaps behave like real hardware and are immune to block execution order.

**12. Why not divide a clock in logic?**
Derived clocks cannot be constrained reliably, arrive with unknown skew, and break timing analysis. Use a clock enable.

**13. What is a two-flop synchroniser for?**
To let a metastable signal settle before it is used in the destination domain. It is the only correct way to cross a single bit; multi-bit data needs Gray coding, a handshake or a FIFO.

**14. What is the extra pointer bit in a FIFO for?**
With AW+1 bits, pointer equality means empty and equality except the top bit means full — one lap is distinguishable from zero.

**15. Why Gray-code FIFO pointers?**
Only one bit changes per increment, so a pointer sampled mid-transition is either the old or the new value, never a mixture.

**16. What cannot be synthesized?**
`initial` (ASIC), `#delays`, `fork`/`join`, `wait`, named events, `real`/`time`, file I/O, `force`/`release`, `===`/`!==`, and loops whose bounds are not constant.

**17. How do you make a RAM infer block RAM?**
Reads and writes inside a single clocked block, no reset on the array, synchronous read (`rdata <= mem[addr]`), and no asynchronous read from the same array.

**18. What is the difference between `$display` and `$strobe`?**
`$display` runs in the active region and sees pre-update values; `$strobe` runs at the end of the time step and sees the settled values after non-blocking updates.

**19. Why is a testbench with `#1` after the clock edge a good idea?**
It samples after non-blocking updates have landed, avoiding a race between the DUT's update and the checker's read.

**20. What is the fastest way to find a latch?**
Read the synthesis log for "inferred latch"; every entry is either a bug or a deliberate decision that should be documented.

**21. Why does an unconstrained design report "timing met"?**
Because timing analysis only checks what constraints describe. No clock, no paths, no failures — and no information.

**22. What is the difference between `wire` and `reg` in a port list?**
An `input` is always a net; an `output` driven by an `assign` or an instance is a net, while an `output` driven inside an `always` must be declared `reg`. SystemVerilog's `logic` covers both.

**23. When do you need `automatic` on a task or function?**
When it can be called re-entrantly or recursively: concurrent testbench calls, recursion, or the same function from two blocks. Without it, locals are static and shared.

**24. What does `$clog2` compute, and why use it?**
The ceiling of log₂: the number of bits needed to index `N` items. Using it makes address and counter widths correct when a depth parameter changes.

**25. How do you cross a 32-bit configuration word between clock domains?**
With a handshake: hold the data stable, synchronise a request bit, wait for an acknowledge. Per-bit synchronisers would allow a mixture of old and new bits.
