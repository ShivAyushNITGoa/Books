# 12. Timing Controls, Events and Timescale

Timing controls are how a simulation advances. They have no hardware equivalent — a real circuit does not "wait 10 ns" — which is precisely why they belong in testbenches and models, and never in RTL.

## 12.1 The three waits

```verilog "Delay, edge and level sensitivity (waits.v)"
initial begin
    #10;                    // wait 10 time units
    @(posedge clk);         // wait for the next rising edge
    @(a or b);              // wait for any change on a or b
    wait (ready === 1'b1);  // wait until the condition is true (level sensitive)
end
```

| Control | Blocks until | Synthesizable |
|---|---|---|
| `#n` | n time units elapse | No |
| `@(posedge sig)` | A rising edge on `sig` | Only as an `always` sensitivity list |
| `@(a or b)` | Any change on the listed signals | Only as an `always` sensitivity list |
| `@*` | Any change in signals read by the block | Yes, in `always` |
| `wait (expr)` | `expr` becomes true | No |
| `-> event_name` | Triggers a named event | No |

The key distinction: an event control **as the sensitivity list of an `always` block** is synthesizable (it defines the clock); the same construct **in the middle of a procedural block** is not, because hardware cannot pause half-way through.

### What counts as an edge

`posedge` is not the same test as `0` followed by `1`. The standard defines a positive edge as any of these transitions:

| Transition | Counts as `posedge`? | Why it matters |
|---|---|---|
| `0 -> 1` | Yes | The obvious case |
| `0 -> x` | Yes | An uninitialised or contended signal still triggers |
| `x -> 1` | Yes | Resolution from unknown to known triggers |
| `1 -> x` | No | Not a positive edge (it is a `negedge`-style fall in the four-state sense) |
| `1 -> 0` | No | That is `negedge` |

So a flop can be clocked by a signal that never actually reaches a clean 1, and an `always @(posedge clk)` block can run once more than the clean waveform suggests. This is one reason to start simulation with a defined clock and an explicit reset rather than relying on power-up unknowns.

> **Gotcha —** `#0` is not a universal race fix. It moves a statement into the inactive region, which changes *when* it runs relative to other active events but does not make two orders deterministic in general and does not advance simulation time. If a testbench needs a value from the DUT after non-blocking updates, sample after a real delay or at the opposite edge; if the DUT itself races, fix the DUT.

## 12.2 Inter-assignment versus intra-assignment delay

```verilog "Two placements of the same delay, two different meanings (delay_place.v)"
initial begin
    a = 1;          // (1) change a now
    #5 b = a;       // (2) wait 5, then read a and assign -> b gets the value at t+5

    c = #5 d;       // (3) sample d NOW, assign the captured value 5 units later
    e <= #5 f;      // (4) non-blocking with output delay: sample f now, update later
end
```

Form (2) is an **inter-assignment delay**: the statement itself is delayed, so it sees whatever `a` is at that future time. Form (3) is an **intra-assignment delay**: the right-hand side is captured immediately and only the assignment is postponed. The difference only shows up when the sampled signal changes during the delay — which is exactly the bug it causes.

## 12.3 Named events

```verilog "Synchronising two initial blocks with an event (event_demo.v)"
event data_ready;

initial begin
    #10;
    $display("producer: data ready");
    -> data_ready;               // trigger
end

initial begin
    @(data_ready);               // wait for the trigger
    $display("consumer: got it at %0t", $time);
end
```

Events are a lightweight synchronisation primitive, useful in complex testbenches when you do not want to route a signal through the design. They are simulation-only.

## 12.4 `timescale` and time units

```verilog
`timescale 1ns / 1ps
//           ^unit    ^precision
```

- **Time unit**: the meaning of `#1` and of reported delays.
- **Time precision**: the smallest resolvable fraction; delays are rounded to this grid.

The directive applies to the file from that point onward (and to modules compiled after it), which is why a missing `` `timescale `` in one file can make an entire simulation report times 1000× off. Verilog-2005 offers a module-scoped alternative:

```verilog "Module-scoped time units (timeunits.v)"
module timeunits;
    timeunit      1ns;
    timeprecision 1ps;

    initial begin
        #1.5;                       // 1.5 ns, resolvable to 1 ps
        $display("t = %0t", $time); // %0t prints in the module's unit
    end
endmodule
```

| Format | Prints |
|---|---|
| `%t` | Time scaled to the current unit, with trailing zeros |
| `%0t` | Time scaled, minimum width |
| `$time` | 64-bit integer time, in the scope's unit |
| `$realtime` | Real-valued time, preserving fractions |
| `$timeformat` | Sets unit, precision and suffix for `%t` |

```verilog "Readable time stamps (timeformat.v)"
initial begin
    $timeformat(-9, 2, " ns", 8);    // -9 = nanoseconds, 2 decimals, 8 chars
    #123.45;
    $display("done at %t", $realtime);   // done at   123.45 ns
end
```

> **Gotcha —** Two files with different `` `timescale `` directives in one simulation produce the classic "my testbench waited 1000× too long" bug. Put the directive at the top of every file, use the same unit everywhere, and prefer `1ns/1ps` unless you are modelling something faster.

## 12.5 Clocks and resets in a testbench

```verilog "Canonical clock, reset and run-for-N-cycles structure (tb_clock.v)"
module tb_clock;
    reg clk = 1'b0;
    reg rst_n = 1'b0;

    // 100 MHz clock: 10 ns period
    always #5 clk = ~clk;

    initial begin
        rst_n = 1'b0;
        repeat (4) @(posedge clk);
        rst_n = 1'b1;                 // release reset in step with the clock
        repeat (100) @(posedge clk);
        $finish;
    end
endmodule
```

Releasing reset synchronously with the clock (rather than at an arbitrary `#` time) makes waveforms readable and avoids races between the reset and the first active edge.

## 12.6 `wait`, `fork`/`join` and concurrency

```verilog "Parallel stimulus with fork/join (fork_join.v)"
initial begin
    fork
        begin : drive_a
            #10 a = 1'b1;
            #20 a = 1'b0;
        end
        begin : monitor
            forever @(posedge clk) $display("t=%0t a=%b", $time, a);
        end
    join
    $display("both branches finished");
end
```

`fork`/`join` starts statements concurrently and waits for all of them; `join_any` and `join_none` are SystemVerilog. None of it is synthesizable. Use it for stimulus that must happen in parallel (drive a bus while a monitor watches it).

# 13. Gate-Level, Switch-Level and UDP Modeling

Structural modeling describes a circuit as instances and wires. At the gate level, Verilog provides built-in primitives so that netlists can be written and simulated without a library.

## 13.1 Gate primitives

```verilog "Built-in gate primitives (gates.v)"
module gates (
    input  wire a, b, c,
    output wire y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor,
    output wire y_buf, y_bufif
);
    and  g1 (y_and,  a, b);        // output first, then inputs
    or   g2 (y_or,   a, b);
    not  g3 (y_not,  a);
    nand g4 (y_nand, a, b, c);     // three-input gate
    nor  g5 (y_nor,  a, b);
    xor  g6 (y_xor,  a, b);
    xnor g7 (y_xnor, a, b);

    buf       g8 (y_buf, a);
    bufif1    g9 (y_bufif, a, b);  // tri-state: drive a when b is 1
endmodule
```

Primitives take an optional instance name, an optional drive strength, and an optional delay:

```verilog
and            (y1, a, b);              // anonymous instance
and  #(2)      (y2, a, b);              // 2-unit delay
and  (strong1, weak0) #(1,2) (y3, a, b);// strength and rise/fall delay
bufif0         (y4, a, en);             // drive when en == 0
```

| Primitive group | Names |
|---|---|
| Multi-input gates | `and`, `nand`, `or`, `nor`, `xor`, `xnor` |
| Buffers/inverters | `buf`, `not` |
| Tri-state | `bufif0`, `bufif1`, `notif0`, `notif1` |
| Pull | `pullup`, `pulldown` |
| Switches | `nmos`, `pmos`, `cmos`, `rnmos`, `rpmos`, `tran`, `tranif0`, `tranif1` |

## 13.2 User-defined primitives (UDPs)

A UDP is a truth table for a combinational or sequential cell. It is the standard way to model library cells that do not decompose into gates.

```verilog "A combinational UDP and a sequential UDP (udp_examples.v)"
// Combinational: 2-input XOR, with x where the table is not covered
primitive udp_xor (out, a, b);
    output out;
    input  a, b;
    table
        0 0 : 0;
        0 1 : 1;
        1 0 : 1;
        1 1 : 0;
        // any other combination (x/z) yields x by default
    endtable
endprimitive

// Sequential: a transparent latch with an enable
primitive udp_latch (q, d, en);
    output q;
    reg    q;
    input  d, en;
    initial q = 1'bx;
    table
        // d  en : q : q+
           0   1 : ? : 0;
           1   1 : ? : 1;
           ?   0 : ? : -;      // - means "hold previous value"
    endtable
endprimitive
```

UDP rules: one output, one or more inputs, one truth table, no `z` on the output of a sequential UDP, and inputs may use `?` for don't-care. UDPs are not synthesizable — they *describe* library cells that the synthesiser already has.

## 13.3 `specify` blocks: pin-to-pin timing

A `specify` block attaches delays to module paths and declares timing checks. It is how a standard-cell or FPGA primitive model carries its timing.

```verilog "Path delays and a setup check (cell_and2.v)"
module cell_and2 (input wire a, b, output wire y);
    and (y, a, b);

    specify
        specparam tRise = 0.12, tFall = 0.09;

        (a => y) = (tRise, tFall);      // full connection
        (b => y) = (tRise, tFall);

        $setup(a, posedge clk, 0.05);    // timing check (needs a clk port)
    endspecify
endmodule
```

| Statement | Meaning |
|---|---|
| `(a => y) = 0.1;` | Every path from `a` to `y` |
| `(a *> y) = 0.1;` | Same, but only for paths that exist |
| `(posedge clk => (q +: d)) = 0.2;` | Edge-sensitive path with polarity |
| `$setup`, `$hold`, `$width`, `$period`, `$recovery`, `$skew` | Timing checks that report violations |
| `$setuphold` | Combined setup/hold check |

Timing checks report violations during simulation and are the mechanism behind SDF back-annotation: after place and route, the extracted delays are written to an SDF file and loaded into these paths for gate-level simulation.

## 13.4 Structural style in practice

Hand-written gate-level code is rare — synthesis produces it. You will meet it in three places:

- **Netlists** produced by synthesis, which are flat `assign` and primitive/gate instances.
- **Library models** (`.v` files shipped with a process design kit) using UDPs, `specify` and timing checks.
- **Teaching and small glue logic**, where instantiating primitives is occasionally clearer than an expression.

```verilog "A structural full adder, the classic textbook example (full_adder_gates.v)"
module full_adder_gates (
    input  wire a, b, cin,
    output wire sum, cout
);
    wire s1, c1, c2;

    xor  x1 (s1, a, b);
    xor  x2 (sum, s1, cin);
    and  a1 (c1, a, b);
    and  a2 (c2, s1, cin);
    or   o1 (cout, c1, c2);
endmodule
```

> **Tip —** If you find yourself instantiating gates in RTL, ask what you are trying to control. Usually the answer is a technology-specific cell (a carry chain, a DDR register, a block-RAM primitive) and the right tool is a vendor instantiation with a `translate_off` simulation model, not generic gates.

# 14. Elaboration: Parameters, Generate and Compile-Time Structure

Elaboration is the phase between parsing and simulation/synthesis in which modules are instantiated, parameters are resolved, `generate` is expanded and constant expressions are evaluated. Most "impossible" width bugs are really elaboration bugs.

## 14.1 What happens at elaboration

1. The top module is identified.
2. Each instance is created, and parameter values are resolved (defaults, positional overrides, named overrides).
3. `generate` constructs are expanded; `genvar` loops become replicated instances.
4. Constant functions and expressions (`$clog2`, arithmetic on parameters) are evaluated.
5. Widths are checked and ports connected.

Anything that depends only on parameters is *free* — it costs no hardware. That is the whole point of parameterisation: one source file, many hardware instances.

## 14.2 Parameter passing

```verilog "Three ways to set parameters, in order of preference (param_pass.v)"
module leaf #(parameter integer W = 8, parameter integer D = 4) (
    input wire [W-1:0] din,
    output wire [W-1:0] dout
);
    assign dout = din;
endmodule

module mid #(parameter integer W = 16) (
    input wire [W-1:0] din,
    output wire [W-1:0] dout
);
    // 1. named override, values derived from the parent's parameter
    leaf #(.W(W), .D(8)) u_leaf (.din(din), .dout(dout));
endmodule

module top;
    wire [23:0] a, b;
    // 2. positional override: values in declaration order — fragile
    mid #(24) u_mid (.din(a), .dout(b));

    // 3. defparam: deprecated, do not use in new code
    // defparam u_mid.u_leaf.D = 2;
endmodule
```

Named overrides make the intent visible and survive reordering of the parameter list. Positional overrides silently change meaning if a parameter is inserted. `defparam` is deprecated because it makes elaboration order significant.

## 14.3 Generate in depth

`generate` has three forms and they compose:

```verilog "generate for, if and case (gen_all.v)"
module gen_all #(
    parameter integer N    = 8,
    parameter integer MODE = 0        // 0 = registered output, 1 = combinational
) (
    input  wire         clk,
    input  wire [N-1:0] a, b,
    output wire [N-1:0] sum,
    output wire         cout,
    output reg  [N-1:0] sum_q,
    output wire [7:0]   tag_o
);
    wire [N:0] carry;
    assign carry[0] = 1'b0;

    genvar i;
    generate
        // ---- for: replicate one bit-slice of the adder ---------------
        for (i = 0; i < N; i = i + 1) begin : g_bit
            assign sum[i]     = a[i] ^ b[i] ^ carry[i];
            assign carry[i+1] = (a[i] & b[i]) | (a[i] & carry[i])
                              | (b[i] & carry[i]);
        end

        // ---- if: exactly one of these branches is elaborated ---------
        if (MODE == 0) begin : g_reg
            always @(posedge clk) sum_q <= sum;     // registered copy
        end else begin : g_comb
            always @* sum_q = sum;                  // combinational copy
        end

        // ---- case: pick a build-time constant ------------------------
        case (N)
            8:       begin : g_n8  assign tag_o = 8'd8;  end
            16:      begin : g_n16 assign tag_o = 8'd16; end
            default: begin : g_nd  assign tag_o = 8'd0;  end
        endcase
    endgenerate

    assign cout = carry[N];
endmodule
```

| Form | Purpose |
|---|---|
| `generate for` | Replicate instances, wires, always blocks |
| `generate if` | Include structure conditionally |
| `generate case` | Select structure by a constant |

Rules that avoid surprise:

- A `genvar` loop with a body that declares anything needs a **named block**; the block becomes part of the hierarchical name (`g_bit[3].sum`).
- Loop bounds must be constant expressions; `i < N` with a parameter `N` is fine.
- Do not assign the same signal from two different generate branches — the branches are mutually exclusive at elaboration, but tools differ on how loudly they complain.
- `generate` cannot contain timing controls that depend on runtime values, but it can contain `always` blocks with clock edges.

## 14.4 Instance arrays

Before `generate`, Verilog supported arrays of instances with a range. They still work and are terser:

```verilog "Instance arrays (inst_array.v)"
module inst_array;
    wire [7:0] d_in, d_out;

    // Eight copies of leaf, connected to slices of the buses
    leaf #(.W(1)) u_leaf [7:0] (
        .din  (d_in),
        .dout (d_out)
    );
endmodule
```

This connects bit `i` of `d_in` to instance `i`. It is compact, but `generate` is more flexible (per-instance parameters, nested structure, conditional inclusion) and is the modern idiom.

## 14.5 Conditional compilation

`` `ifdef `` is textual, happens before elaboration, and is the standard mechanism for tool-specific code and for excluding simulation-only constructs:

```verilog "Excluding a model from synthesis (ifdef.v)"
module with_model (input wire a, output wire y);
    assign y = ~a;

`ifdef SIMULATION
    initial $display("model: behavioural");
`endif

`ifdef FPGA
    // vendor-specific I/O buffer instantiation
`else
    // ASIC placeholder
`endif
endmodule
```

Define macros on the command line (`iverilog -DSIMULATION`, `+define+SIMULATION`) rather than editing source. Vendor pragmas such as `// synthesis translate_off` / `translate_on` achieve a similar effect for a *block* of code without preprocessing, and are widely supported.

> **Warning —** Two `ifdef` styles in one project (some files using `` `SIMULATION ``, others using `` `SIM ``) is a reliable source of "works on my machine". Keep the macro names in a single header file included everywhere, or pass them from the build script.

## 14.6 Elaboration-time checks worth writing

```verilog "Assert parameter sanity at elaboration (param_check.v)"
module param_check #(parameter integer WIDTH = 8, parameter integer DEPTH = 16) (
    input wire clk
);
    // synthesis translate_off
    initial begin
        if (WIDTH < 1)                       $fatal(1, "WIDTH must be >= 1");
        if (DEPTH < 2)                       $fatal(1, "DEPTH must be >= 2");
        if ((DEPTH & (DEPTH - 1)) != 0)      $fatal(1, "DEPTH must be a power of 2");
    end
    // synthesis translate_on
endmodule
```

`$fatal` (Verilog-2005) stops the simulation with an error code, which makes a bad parameterisation fail immediately at time 0 rather than as a mysterious `x` an hour later.
