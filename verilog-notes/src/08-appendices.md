# Appendix A. Reserved Keywords

The following words are reserved by IEEE 1364-2005 and may not be used as identifiers. Names that are keywords in SystemVerilog but not in Verilog (`logic`, `bit`, `always_comb`, `interface`, `class`, `unique`, `enum`, `struct`, `typedef`) are *not* in this list.

| Category | Keywords |
|---|---|
| Structural | `module` `macromodule` `endmodule` `primitive` `endprimitive` `config` `endconfig` `design` `instance` `cell` `liblist` `library` `use` `incdir` `include` |
| Ports and nets | `input` `output` `inout` `wire` `tri` `tri0` `tri1` `triand` `trior` `trireg` `wand` `wor` `supply0` `supply1` `uwire` `scalared` `vectored` |
| Variables | `reg` `integer` `real` `realtime` `time` `event` `genvar` `signed` `unsigned` |
| Constants | `parameter` `localparam` `defparam` `specparam` |
| Behaviour | `initial` `always` `begin` `end` `if` `else` `case` `casex` `casez` `endcase` `default` `for` `while` `repeat` `forever` `fork` `join` `disable` `wait` `assign` `deassign` `force` `release` |
| Tasks and functions | `task` `endtask` `function` `endfunction` `automatic` |
| Timing and events | `posedge` `negedge` `edge` `ifnone` |
| Gates and switches | `and` `nand` `or` `nor` `xor` `xnor` `not` `buf` `bufif0` `bufif1` `notif0` `notif1` `nmos` `pmos` `cmos` `rnmos` `rpmos` `rcmos` `tran` `tranif0` `tranif1` `rtran` `rtranif0` `rtranif1` `pullup` `pulldown` |
| Strengths | `supply0` `supply1` `strong0` `strong1` `pull0` `pull1` `weak0` `weak1` `highz0` `highz1` `small` `medium` `large` |
| Specify | `specify` `endspecify` `table` `endtable` `pulsestyle_onevent` `pulsestyle_ondetect` `showcancelled` `noshowcancelled` |
| Generate | `generate` `endgenerate` |

> **Note —** `signed`, `automatic`, `generate`, `genvar`, `localparam`, `uwire` and the `endgenerate`/`endtask` companions arrived with Verilog-2001/2005. Legal Verilog-1995 code that uses these as identifiers will not compile under a modern tool.

# Appendix B. Operator Precedence

Highest to lowest. All binary operators are left-associative except `?:`, which is right-associative.

| Level | Operators | Description | Associativity |
|---|---|---|---|
| 1 | `+ - ! ~ & ~& \| ~\| ^ ~^` | Unary | — |
| 2 | `**` | Power | Left |
| 3 | `* / %` | Multiply, divide, modulo | Left |
| 4 | `+ -` | Add, subtract | Left |
| 5 | `<< >> <<< >>>` | Shifts | Left |
| 6 | `< <= > >=` | Relational | Left |
| 7 | `== != === !==` | Equality | Left |
| 8 | `&` | Bitwise AND | Left |
| 9 | `^ ~^` | Bitwise XOR, XNOR | Left |
| 10 | `\|` | Bitwise OR | Left |
| 11 | `&&` | Logical AND | Left |
| 12 | `\|\|` | Logical OR | Left |
| 13 | `?:` | Conditional | Right |
| 14 | `{} {{}}` | Concatenation, replication | — |

Three consequences worth remembering:

- `a & b == c` parses as `a & (b == c)` — comparison binds tighter than bitwise AND.
- `a + b >> 1` parses as `a + (b >> 1)`.
- `a ? b : c ? d : e` parses as `a ? b : (c ? d : e)`.

# Appendix C. System Tasks and Functions

| Task / function | Purpose |
|---|---|
| **Display** | |
| `$display(fmt, args)` | Print with newline; active region |
| `$write(fmt, args)` | Print without newline |
| `$strobe(fmt, args)` | Print at end of time step (postponed region) |
| `$monitor(fmt, args)` | Print whenever an argument changes |
| `$displayb` `$displayh` `$displayo` | Default radix variants |
| **File I/O** | |
| `$fopen(name, mode)` | Open; returns descriptor or 0 |
| `$fclose(fd)` | Close |
| `$fdisplay` `$fwrite` `$fstrobe` `$fmonitor` | File versions |
| `$fscanf(fd, fmt, args)` | Formatted read |
| `$fgets(str, fd)` | Read a line |
| `$feof(fd)` | End-of-file test |
| `$readmemb` `$readmemh` | Load memory from binary/hex file |
| `$writememb` `$writememh` | Dump memory to file |
| **Simulation control** | |
| `$finish` `$stop` | End / break |
| `$fatal(code, msg)` `$error` `$warning` `$info` | Severity messages (2005) |
| `$time` `$stime` `$realtime` | Current time |
| `$timeformat(unit, prec, suffix, width)` | Format for `%t` |
| `$printtimescale` | Report the active timescale |
| **Waveforms** | |
| `$dumpfile("f.vcd")` | Set dump file |
| `$dumpvars(levels, scope)` | Start dumping |
| `$dumpoff` `$dumpon` `$dumpall` `$dumplimit` | Dump control |
| **Random and math** | |
| `$random` `$random(seed)` | Pseudo-random 32-bit signed |
| `$clog2(n)` | Ceiling log2 (2005) |
| `$signed(x)` `$unsigned(x)` | Signedness cast |
| `$rtoi(x)` `$itor(x)` | Real ↔ integer |
| `$realtobits(x)` `$bitstoreal(v)` | Real ↔ 64-bit pattern |
| `$ln` `$log10` `$exp` `$sqrt` `$pow` `$floor` `$ceil` | Maths |
| **Arguments** | |
| `$test$plusargs("NAME")` | Flag test |
| `$value$plusargs("NAME=%d", var)` | Parse a value |
| **Hierarchy and scope** | |
| `$%m` (format) | Current hierarchical name |
| `$root` | Root of the hierarchy |
| `$unit` | Compilation-unit scope |

# Appendix D. Compiler Directives

| Directive | Meaning |
|---|---|
| `` `define NAME value `` | Define a macro; may take arguments |
| `` `undef NAME `` | Remove a macro |
| `ifdef` / `ifndef` / `else` / `endif` | Conditional compilation |
| `` `ifndef NAME `` | Conditional on "not defined" |
| `` `elsif NAME `` | Else-if branch |
| `` `include "file" `` | Textual include |
| `` `timescale 1ns/1ps `` | Time unit and precision for the file |
| `` `default_nettype none|wire `` | Undeclared identifier policy |
| `` `resetall `` | Restore all directives to defaults |
| `` `celldefine / `endcelldefine `` | Mark library cells |
| `` `unconnected_drive pull0|pull1 / `nounconnected_drive `` | Drive strength for unconnected ports |
| `` `line number "file" 0 `` | Override reported location |
| `` `begin_keywords "1364-2001" / `end_keywords `` | Select keyword set |
| `` `pragma `` | Tool-specific directive (2005) |
| `` `uselib `` | Library search path (config) |

```verilog "A typical file header (header_pattern.v)"
`default_nettype none
`timescale 1ns / 1ps

`define BUS_WIDTH 32
`define SAT(x, lo, hi) ((x) < (lo) ? (lo) : ((x) > (hi) ? (hi) : (x)))

module header_pattern (input wire [`BUS_WIDTH-1:0] d);
    // ...
endmodule

`default_nettype wire
```

# Appendix E. Synthesis Pattern Cheat Sheet

| Intent | Write this | Hardware |
|---|---|---|
| Inverter | `assign y = ~a;` | NOT |
| AND/OR/XOR | `assign y = a & b;` etc. | Gates |
| 2:1 mux | `assign y = s ? a : b;` | Mux |
| 4:1 mux | `case (s) … endcase` with `default` | Mux tree |
| Decoder | `y = 0; y[sel] = 1;` | Decoder |
| Priority encoder | `if … else if` chain | Priority mux |
| Adder | `assign {c, s} = a + b;` | Adder/carry chain |
| Incrementer | `q <= q + 1;` | Counter |
| Comparator | `assign eq = (a == b);` | XNOR + AND tree |
| Tri-state pad | `assign pad = oe ? d : 1'bz;` | Tri-state buffer |
| D flip-flop | `always @(posedge clk) q <= d;` | Flip-flop |
| Flop with async reset | `always @(posedge clk or negedge rst_n) …` | Flop with async clear |
| Flop with enable | `if (en) q <= d;` | Flop with enable mux |
| Shift register | `q <= {q[N-2:0], d};` | Shift register |
| Parallel load register | `if (load) q <= d;` | Flop with load mux |
| Counter with terminal count | `if (q == N-1) q <= 0; else q <= q+1;` | Counter + comparator |
| FSM | three blocks: register, next state, output | State register + next-state logic |
| Latch | incomplete `if` | Latch (usually a bug) |
| ROM | initialised array or `case` | LUTs / block RAM |
| Single-port RAM | clocked write + clocked read | Block RAM |
| Register file | clocked write + `assign` reads | Distributed RAM / flops |
| Synchroniser | two flops in series | Two flip-flops |
| Asynchronous FIFO | gray pointers + dual-port RAM | BRAM + synchronisers |
| Multiplier | `assign p = a * b;` | DSP/multiplier |
| Barrel shifter | `assign y = a >> n;` | Log₂ mux stages |
| Delay line | `always @(posedge clk) d <= {d[N-2:0], din};` | Shift register |

# Appendix F. Common Errors and Their Fixes

| Message or symptom | Cause | Fix |
|---|---|---|
| `syntax error near end` | Missing semicolon on the previous line | Check the line before |
| `unexpected token ','` in a port list | Extra comma, or a trailing comma before `)` in Verilog | Remove it; Verilog does not allow trailing commas |
| `Identifier 'x' has not been declared` | Typo, or `default_nettype none` doing its job | Declare it |
| `cannot assign to wire` | Procedural assignment to a net | Declare it `reg` (or `output reg`) |
| `lvalue required` | Assigning to an expression or a net in an `always` | Fix the target |
| `Illegal left-hand side` | Same | Same |
| `inferred latch for signal y` | Incomplete combinational assignment | Add `else`/`default`/a default assignment |
| `multiple drivers` | Two blocks or an `assign` plus a block | One driver per signal |
| `constant expression required` | A part-select or replication with a variable | Use `+:`/`-:` or a constant |
| `width mismatch in assignment` | Silent truncation or extension | Size the operands explicitly |
| Simulation hangs at time 0 | `always` block with no timing control, or a combinational loop | Add an event control; break the loop |
| `x` everywhere at time 0 | No reset | Reset all state |
| Outputs look one cycle late | Sampling before the NBA update | Sample after `#1` or use `$strobe` |
| Works in simulation, fails at gate level | Delays or `initial` values used as logic | Remove simulation-only constructs |
| `$finish` not reached; regression hangs | Missing timeout | Add a watchdog |
| `Port size does not match` | Instantiation width differs from the port | Fix widths or parameters |
| `casex` arm matched unexpectedly | `x` in the selecting expression | Use `case` or `casez` |
| `Task/function cannot contain timing control` | `#`, `@`, `wait` inside a function | Use a task, or remove the timing |
| `Function must have at least one input` | Empty argument list | Add an input |
| `Recursive function requires automatic` | Recursion with static storage | Declare `automatic` |
| `Cannot open file` from `$readmemh` | Wrong path | Use an absolute path or run from the project directory |
| `Value too large for width` warning | Literal wider than the target | Widen the target or truncate deliberately |
| `Simulation time units differ` | Mixed `` `timescale `` directives | One directive per file, consistently |
| `always` block never triggers | Wrong edge or missing signal in the list | `@*` for combinational |
| Wrong count at the wrap point | Counter width too small | Widen, or use `$clog2` |
| Adder loses the carry | Result width equals operand width | Add one bit to the result |
| Negative values become large positives | Mixed signed/unsigned expression | Make all operands signed |
| `Initial` value ignored after synthesis | ASIC ignores `initial` | Use a reset |
| Blocking and non-blocking mixed | Order-dependent behaviour | Separate combinational and sequential blocks |
| `Index out of range` | Part-select beyond the vector | Check indices and widths |

# Appendix G. Glossary

| Term | Meaning |
|---|---|
| **ANSI ports** | Port declarations in the module header (Verilog-2001) |
| **Assertion** | A property that must hold; checked during simulation or formally |
| **Asynchronous** | Not related to a clock edge — immediately effective |
| **Behavioural** | Style using arbitrary procedural code, often not synthesizable |
| **Blocking assignment** | `=` — evaluate and update immediately |
| **CDC** | Clock domain crossing; a signal that travels between unrelated clocks |
| **Combinational logic** | Outputs depend only on current inputs; no state |
| **Constraint (SDC)** | A statement of the required timing, in a Tcl-based format |
| **Continuous assignment** | `assign`; a permanent relationship to a net |
| **DUT** | Design under test |
| **Elaboration** | Phase in which instances, parameters and generate are resolved |
| **FSM** | Finite state machine |
| **FF / flop** | Flip-flop; edge-triggered storage element |
| **Formal verification** | Proving properties over all inputs rather than simulating |
| **Full/empty** | FIFO flags; computed from pointers |
| **Gate-level** | Structural description using primitives or library cells |
| **Generate** | Elaboration-time replication or selection of structure |
| **Gray code** | Encoding where consecutive values differ in one bit |
| **Hierarchy/instance** | A module used inside another; its path names form a tree |
| **Inertial delay** | A delay that suppresses pulses shorter than itself |
| **Intra-assignment delay** | `a = #5 b;` — sample first, assign later |
| **Latch** | Level-sensitive storage; inferred by incomplete combinational code |
| **Lint** | Static analysis that finds suspicious code without simulating |
| **LFSR** | Linear-feedback shift register; pseudo-random sequence |
| **Mealy FSM** | Outputs depend on state and inputs |
| **Metastability** | An unresolved output caused by sampling a changing input |
| **Moore FSM** | Outputs depend only on state |
| **Multiple drivers** | Two sources on one signal; an error in synthesis |
| **Net** | A wire-like object driven continuously; no storage |
| **Non-blocking assignment** | `<=` — evaluate now, update at end of time step |
| **Path delay** | Delay from an input port to an output port, in `specify` |
| **Place and route** | Physical implementation of a netlist |
| **Primitive** | Built-in gate/switch, or a user-defined primitive (UDP) |
| **Procedural block** | `initial` or `always` |
| **Register file** | Small multiported array, usually of flops |
| **RTL** | Register-transfer level; synthesizable behavioral style |
| **Scoreboard** | Structure that stores expected results and compares them |
| **Sensitivity list** | The events that trigger an `always` block |
| **Setup/hold time** | Stability requirements around a clock edge |
| **Skid buffer** | One-entry elastic buffer for back-pressure |
| **Slew/fanout** | Output drive limits, relevant to timing and signal integrity |
| **Slack** | The margin by which a timing path passes or fails |
| **Synthesis** | Translation of RTL into a gate netlist |
| **Testbench** | Simulation-only module that drives and checks the DUT |
| **Timescale** | The unit and precision of simulation time |
| **Tri-state** | A driver that can be high, low or high-impedance (`z`) |
| **Unrolling** | Replicating a loop body once per iteration in hardware |
| **VCD** | Value Change Dump; the standard waveform file format |
| **Vector** | A multi-bit signal |
| **X** | Unknown/conflicting value in the four-state system |
| **Z** | High impedance |

# Appendix H. References and Further Reading

**Standards**

- *IEEE Std 1364-2005*, IEEE Standard for Verilog Hardware Description Language — the normative reference for everything in this note.
- *IEEE Std 1364-2001*, the revision that added ANSI ports, `always @*`, `generate`, signed types and `>>>`.
- *IEEE Std 1364-1995*, the original standard.
- *IEEE Std 1800-2017*, SystemVerilog — the superset that contains Verilog 1364-2005.

**Papers and guides**

- Stuart Sutherland, *The IEEE Verilog 1364-2001 Standard: What's New, and Why You Need It* — the clearest summary of the 2001 changes (csg.csail.mit.edu/6.375/6_375_2009_www/papers/sutherland-verilog2001-hdlcon00.pdf).
- Stuart Sutherland, *Verilog-2001 Quick Reference Guide* (sutherland-hdl.com/pdfs/verilog_2001_ref_guide.pdf).
- Clifford Cummings, *Nonblocking Assignments in Verilog Synthesis, Coding Styles That Kill!* (SNUG 2000) — the definitive treatment of `=` versus `<=`.
- Clifford Cummings, *Synthesis and Scripting Techniques for Designing Multi-Asynchronous Clock Designs* (SNUG 2001) and *Simulation and Synthesis Techniques for Asynchronous FIFO Design* (SNUG 2002) — the source of the Gray-pointer FIFO in Chapter 19.
- Clifford Cummings, *State Machine Coding Styles for Synthesis* (SNUG 1998) — the three-block FSM style.
- *Standard Gotchas: Subtleties in the Verilog and SystemVerilog Standards That Every Engineer Should Know* (SNUG 2006, lcdm-eng.com) — width, sign and self-determined expression traps.
- Don Mills and Clifford Cummings, *RTL Coding Styles That Yield Simulation and Synthesis Mismatches* (SNUG 1999).

**Online references and tutorials**

- ChipVerify, Verilog tutorial and quick refresher (chipverify.com/verilog).
- ASIC-World, Verilog tutorial and examples (asic-world.com).
- Nandland, *Blocking vs Nonblocking in Verilog* (nandland.com).
- Sutherland HDL papers and training material (sutherland-hdl.com).
- Sigasi, *ANSI and Non-ANSI Port Declarations in Verilog* (sigasi.com/tech/ansi-vs-non-ansi).
- VLSI Mentor, RTL design patterns, including Gray-pointer synchronisation and SystemVerilog vs Verilog.
- RapidRTL, *Clock domain crossing: the two-flop synchronizer*.
- VerilogGuide (verilogguide.readthedocs.io) and the *Verilog HDL Quick Reference Card* (cheat-sheets.org).

**Tools**

- Icarus Verilog (`iverilog`) — open-source simulator with good Verilog-2005 support.
- Verilator — fast open-source compiler/simulator for synthesizable Verilog and SystemVerilog.
- Yosys — open-source synthesis, useful for seeing what your RTL elaborates to.
- GTKWave — waveform viewer for VCD and FST files.
- Vivado (AMD), Quartus (Intel), Questa/ModelSim (Siemens), VCS (Synopsys), Xcelium (Cadence), Design Compiler and Genus — the commercial flows.

**Books**

- Samir Palnitkar, *Verilog HDL: A Guide to Digital Design and Synthesis* — the standard introductory text.
- Donald Thomas and Philip Moorby, *The Verilog Hardware Description Language* — precise and hardware-focused.
- Michael Ciletti, *Advanced Digital Design with the Verilog HDL* — design-oriented, with good examples.
- Chris Spear and Greg Tumbush, *SystemVerilog for Verification* — the natural next step for verification.

# Appendix I. Lab Exercises with Solutions

Ten exercises, in increasing order of difficulty. Each has a specification, a hint, and a worked solution. Type the solution, simulate it, then break it deliberately and see which check catches the break.

## I.1 Combinational: 4-bit priority encoder with valid

**Specification.** Inputs `req[3:0]`, outputs `code[1:0]` and `valid`. The highest-index asserted request wins. `valid` is 0 when no request is asserted.

```verilog "Solution (priority4.v)"
module priority4 (
    input  wire [3:0] req,
    output reg  [1:0] code,
    output reg        valid
);
    always @* begin
        code  = 2'd0;
        valid = 1'b1;
        if      (req[3]) code = 2'd3;
        else if (req[2]) code = 2'd2;
        else if (req[1]) code = 2'd1;
        else if (req[0]) code = 2'd0;
        else             valid = 1'b0;
    end
endmodule
```

Note the default `valid = 1'b1;` before the chain: without it, the no-request case would infer a latch.

## I.2 Sequential: modulo-6 counter with synchronous enable

```verilog "Solution (counter_mod6.v)"
module counter_mod6 (
    input  wire       clk,
    input  wire       rst_n,      // asynchronous, active low
    input  wire       en,
    output reg  [2:0] count,
    output wire       wrap
);
    assign wrap = (count == 3'd5);
    always @(posedge clk or negedge rst_n)
        if (!rst_n)  count <= 3'd0;
        else if (en) count <= wrap ? 3'd0 : count + 3'd1;
endmodule
```

`count` needs three bits for values 0–5; two bits would wrap at 3.

## I.3 FSM: vending machine

**Specification.** Accepts 5 and 10 unit coins (`coin5`, `coin10` pulses). Dispenses when 15 or more has been inserted, returns to zero, and asserts `dispense` for one cycle. Ignore both coins in the same cycle.

```verilog "Solution (vending.v)"
module vending (
    input  wire clk,
    input  wire rst_n,
    input  wire coin5,
    input  wire coin10,
    output reg  dispense
);
    localparam [1:0] S_0  = 2'd0,
                     S_5  = 2'd1,
                     S_10 = 2'd2;

    reg [1:0] state, next_state;

    always @(posedge clk or negedge rst_n)
        if (!rst_n) state <= S_0;
        else        state <= next_state;

    always @* begin
        next_state = state;
        dispense   = 1'b0;
        case (state)
            S_0:  if (coin10)      next_state = S_10;
                  else if (coin5)  next_state = S_5;
            S_5:  if (coin10)      begin next_state = S_0; dispense = 1'b1; end
                  else if (coin5)  next_state = S_10;
            S_10: if (coin5)       begin next_state = S_0; dispense = 1'b1; end
                  else if (coin10) begin next_state = S_0; dispense = 1'b1; end
            default:               next_state = S_0;
        endcase
    end
endmodule
```

Two 10s (20 units) dispense and keep no change — the specification says nothing about change, which is exactly the kind of ambiguity a specification review should catch.

## I.4 Datapath: saturating 8-bit adder

```verilog "Solution (sat_add8.v)"
module sat_add8 (
    input  wire signed [7:0] a, b,
    output reg  signed [7:0] y
);
    wire signed [8:0] wide = a + b;
    always @* begin
        if (wide > 9'sd127)       y = 8'sd127;
        else if (wide < -9'sd128) y = -8'sd128;
        else                      y = wide[7:0];
    end
endmodule
```

`a + b` must be evaluated at nine bits, which is why `wide` is declared `[8:0]` *and* signed.

## I.5 Memory: 16×8 ROM initialised from a case

```verilog "Solution (rom_case.v)"
module rom_case (
    input  wire [3:0] addr,
    output reg  [7:0] data
);
    always @* begin
        case (addr)
            4'h0: data = 8'h3F;
            4'h1: data = 8'h06;
            4'h2: data = 8'h5B;
            4'h3: data = 8'h4F;
            4'h4: data = 8'h66;
            4'h5: data = 8'h6D;
            4'h6: data = 8'h7D;
            4'h7: data = 8'h07;
            4'h8: data = 8'h7F;
            4'h9: data = 8'h6F;
            default: data = 8'h00;
        endcase
    end
endmodule
```

For 16 entries, a `case` is cheaper than a memory and can be constant-folded if `addr` is known.

## I.6 Clocking: generate a 1 kHz enable from a 50 MHz clock

```verilog "Solution (tick_1khz.v)"
module tick_1khz (
    input  wire clk,       // 50 MHz
    input  wire rst_n,
    output reg  tick       // one-cycle pulse at 1 kHz
);
    localparam integer DIV = 50_000;
    localparam integer W   = $clog2(DIV);
    reg [W-1:0] cnt;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            cnt  <= {W{1'b0}};
            tick <= 1'b0;
        end else if (cnt == DIV-1) begin
            cnt  <= {W{1'b0}};
            tick <= 1'b1;
        end else begin
            cnt  <= cnt + 1'b1;
            tick <= 1'b0;
        end
    end
endmodule
```

## I.7 CDC: pass a 4-bit counter from clk_a to clk_b safely

```verilog "Solution (gray_cross.v)"
module gray_cross (
    input  wire       clk_a, rst_a_n,
    input  wire [3:0] cnt_a,
    input  wire       clk_b, rst_b_n,
    output reg  [3:0] cnt_b
);
    reg [3:0] gray_a, gray_sync1, gray_sync2, bin_b;

    // source domain: convert the binary count to Gray
    always @(posedge clk_a or negedge rst_a_n)
        if (!rst_a_n) gray_a <= 4'd0;
        else          gray_a <= cnt_a ^ (cnt_a >> 1);

    // destination domain: synchronise each Gray bit, then convert back
    always @(posedge clk_b or negedge rst_b_n)
        if (!rst_b_n) begin
            gray_sync1 <= 4'd0;
            gray_sync2 <= 4'd0;
        end else begin
            gray_sync1 <= gray_a;
            gray_sync2 <= gray_sync1;
        end

    integer i;
    always @* begin
        bin_b[3] = gray_sync2[3];
        for (i = 2; i >= 0; i = i - 1)
            bin_b[i] = bin_b[i+1] ^ gray_sync2[i];
    end

    always @(posedge clk_b or negedge rst_b_n)
        if (!rst_b_n) cnt_b <= 4'd0;
        else          cnt_b <= bin_b;
endmodule
```

The counter must be Gray-coded in the source domain. Converting to Gray after synchronising each binary bit would be too late: the bits would already have arrived incoherently.

## I.8 Verification: find the bug

```verilog "What is wrong with this block? (bug_hunt.v)"
always @(posedge clk) begin
    if (en)
        shift = {shift[6:0], din};
    if (shift[7])
        out <= 1'b1;
    else
        out <= 1'b0;
end
```

Three problems: `shift` is assigned with a blocking assignment in a clocked block (so both `if` statements see the new value in the same cycle, collapsing the pipeline); `out` is derived from the *new* `shift[7]` rather than the registered one; and there is no reset, so `shift` starts as `x`. The fix is to use `<=` and reset both registers.

## I.9 Integration: an SPI master byte transmitter

**Specification.** Mode 0 (clock idles low, data sampled on the rising edge), 8 bits MSB first, `start` begins a transfer, `busy` indicates activity, `sclk` is gated off between transfers.

```verilog "Solution (spi_tx.v)"
module spi_tx #(
    parameter integer CLK_DIV = 8       // sclk = clk / (2*CLK_DIV)
) (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       start,
    input  wire [7:0] data,
    output reg        sclk,
    output reg        mosi,
    output reg        busy,
    output wire       done
);
    localparam integer W = $clog2(CLK_DIV);

    reg [W-1:0] div;
    reg [3:0]   bit_cnt;      // 0..8: 8 bits, then a trailing edge
    reg [7:0]   shreg;
    reg         phase;        // 0 = low half, 1 = high half

    assign done = (bit_cnt == 4'd8) && !busy;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            sclk <= 1'b0; mosi <= 1'b0; busy <= 1'b0;
            div <= {W{1'b0}}; bit_cnt <= 4'd0; phase <= 1'b0; shreg <= 8'h00;
        end else if (!busy) begin
            sclk  <= 1'b0;
            div   <= {W{1'b0}};
            bit_cnt <= 4'd0;
            phase <= 1'b0;
            if (start) begin
                busy  <= 1'b1;
                shreg <= data;
                mosi  <= data[7];         // MSB first
            end
        end else begin
            if (div == CLK_DIV-1) begin
                div <= {W{1'b0}};
                if (!phase) begin
                    sclk  <= 1'b1;        // rising edge: data is valid
                    phase <= 1'b1;
                end else begin
                    sclk  <= 1'b0;        // falling edge: shift for the next bit
                    phase <= 1'b0;
                    if (bit_cnt == 4'd7) begin
                        busy    <= 1'b0;
                        bit_cnt <= 4'd8;
                    end else begin
                        bit_cnt <= bit_cnt + 4'd1;
                        shreg   <= {shreg[6:0], 1'b0};
                        mosi    <= shreg[6];
                    end
                end
            end else begin
                div <= div + 1'b1;
            end
        end
    end
endmodule
```

The subtlety is the phase: `mosi` must be stable *before* the rising edge and may only change after the falling edge. Change the order and the slave samples the previous bit.

## I.10 Capstone: extend the UART with a receiver

**Specification.** Add `uart_rx` that samples the line at mid-bit, detects the start edge, shifts in 8 bits LSB first, checks the stop bit, and pulses `valid` for one cycle with the received byte. Include a synchroniser for `rx`, a mid-bit sampling scheme, and a testbench that loops the transmitter back into the receiver.

```verilog "Solution sketch (uart_rx.v)"
module uart_rx #(
    parameter integer CLK_HZ = 50_000_000,
    parameter integer BAUD   = 115_200
) (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       rx_async,
    output reg  [7:0] data,
    output reg        valid,
    output reg        frame_error
);
    localparam integer CPB = CLK_HZ / BAUD;
    localparam integer W   = $clog2(CPB);

    // 1. synchronise the asynchronous input
    reg rx_meta, rx_sync;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) begin rx_meta <= 1'b1; rx_sync <= 1'b1; end
        else        begin rx_meta <= rx_async; rx_sync <= rx_meta; end

    // 2. detect the falling start edge
    reg rx_d;
    wire start_edge = rx_d & ~rx_sync;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) rx_d <= 1'b1;
        else        rx_d <= rx_sync;

    // 3. bit timing state machine
    localparam [1:0] S_IDLE = 2'd0, S_START = 2'd1, S_DATA = 2'd2, S_STOP = 2'd3;
    reg [1:0] state, next_state;
    reg [W-1:0] cnt;
    reg [2:0] bit_idx;
    reg [7:0] shreg;

    always @(posedge clk or negedge rst_n)
        if (!rst_n) state <= S_IDLE;
        else        state <= next_state;

    always @* begin
        next_state = state;
        case (state)
            S_IDLE:  if (start_edge) next_state = S_START;
            S_START: if (cnt == CPB/2 + CPB - 1) next_state = S_DATA; // mid-start
            S_DATA:  if (bit_idx == 3'd7 && cnt == CPB - 1) next_state = S_STOP;
            S_STOP:  if (cnt == CPB - 1) next_state = S_IDLE;
            default: next_state = S_IDLE;
        endcase
    end

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            cnt <= {W{1'b0}}; bit_idx <= 3'd0;
            shreg <= 8'h00; data <= 8'h00;
            valid <= 1'b0; frame_error <= 1'b0;
        end else begin
            valid <= 1'b0;
            if (state != next_state) begin
                cnt <= {W{1'b0}};
                if (next_state == S_DATA) bit_idx <= 3'd0;
            end else begin
                cnt <= cnt + 1'b1;
            end

            if (state == S_DATA && cnt == CPB - 1) begin
                shreg   <= {rx_sync, shreg[7:1]};   // LSB first
                bit_idx <= bit_idx + 1'b1;
            end

            if (state == S_STOP && cnt == CPB - 1) begin
                data        <= shreg;
                valid       <= 1'b1;
                frame_error <= ~rx_sync;             // stop bit must be high
            end
        end
    end
endmodule
```

This exercise has everything that makes a real block hard: an asynchronous input, mid-bit sampling that must account for the start-bit offset, a shift register whose order matters, and a status flag that must be reported without corrupting the data. Test it with a loopback testbench (transmitter output into receiver input), sweeping baud rates and injecting a deliberately wrong stop bit to check `frame_error`.
