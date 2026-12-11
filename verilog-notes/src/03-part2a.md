@@PART 2|Modeling|The three ways to describe hardware — dataflow, behavioural and structural — and the simulation semantics that make sense of them.

# 7. Continuous Assignments and Dataflow Modeling

Dataflow modeling describes a circuit as a set of equations. Each `assign` is a permanent relationship: whenever anything on the right changes, the left changes too. There is no clock and no order — this is pure combinational logic.

## 7.1 The continuous assignment

```verilog "The basic forms of assign (assign_basics.v)"
module assign_basics (
    input  wire [3:0] a, b,
    input  wire       sel,
    output wire [3:0] y_and,
    output wire [3:0] y_mux,
    output wire       y_parity
);
    assign y_and    = a & b;                  // bitwise
    assign y_mux    = sel ? a : b;            // conditional
    assign y_parity = ^a;                     // reduction

    // A declaration with an initialiser is a continuous assignment in disguise
    wire [3:0] y_or = a | b;
endmodule
```

`assign` drives a **net**, never a `reg`. It re-evaluates in zero time whenever an operand changes — that is, the simulator schedules the assignment in the current time slot, not after a delay.

## 7.2 Delays on assignments

A delay on a continuous assignment models propagation delay. It is a simulation modelling feature and is **ignored by synthesis**.

```verilog "Transport and inertial delay (delays.v)"
wire y1, y2, y3;

assign #5 y1 = a & b;        // inertial: pulses shorter than 5 are swallowed
assign #(2, 3) y2 = a | b;   // rise delay 2, fall delay 3
assign #(1:2:3) y3 = a ^ b;  // min:typ:max
```

Inertial delay means a pulse narrower than the delay never appears at the output — which is what a real gate does. Use delay modelling only in cell libraries and gate-level models. In RTL, timing comes from the clock period and the synthesis constraints, not from `#`.

## 7.3 What `assign` cannot do

- It cannot store state. There is no "remember the last value" in a continuous assignment.
- It cannot contain `if`, `case`, `for` or any statement. Use `?:`, `&&`, `||` and functions instead.
- It cannot drive a variable. `assign` requires a net; `always` requires a variable.
- It cannot be inside an `always` or `initial` block.

The idiomatic split is: **combinational logic with `assign` (or `always @*`), sequential logic with `always @(posedge clk)`**. Mixing `assign` and `always` for the same signal is a multiple-driver error.

## 7.4 Expressing logic without statements

Anything a combinational block can compute, an expression can compute too — and expression-only style is often clearer for short functions.

```verilog "A 4:1 mux, four ways (mux4_styles.v)"
module mux4_styles (
    input  wire [3:0] d0, d1, d2, d3,
    input  wire [1:0] sel,
    output wire [3:0] y_nested,
    output wire [3:0] y_indexed,
    output reg  [3:0] y_case,
    output reg  [3:0] y_if
);
    // 1. nested conditional (dataflow)
    assign y_nested = sel[1] ? (sel[0] ? d3 : d2)
                             : (sel[0] ? d1 : d0);

    // 2. indexing into a concatenation — compact, synthesises to a mux
    assign y_indexed = {d3, d2, d1, d0} >> (sel * 4) & 4'hF;

    // 3. case statement
    always @* begin
        case (sel)
            2'd0:    y_case = d0;
            2'd1:    y_case = d1;
            2'd2:    y_case = d2;
            default: y_case = d3;
        endcase
    end

    // 4. if/else chain — same hardware, priority-encoder shaped
    always @* begin
        if      (sel == 2'd0) y_if = d0;
        else if (sel == 2'd1) y_if = d1;
        else if (sel == 2'd2) y_if = d2;
        else                  y_if = d3;
    end
endmodule
```

All four produce a 4:1 multiplexer. Style 2 is clever and should be used sparingly: it is compact, but a reviewer has to reconstruct the intent. Style 3 is the clearest and scales to any number of inputs.

## 7.5 Drive strengths

A strength (`supply`, `strong`, `pull`, `weak`, `highz`) describes how hard a driver pulls. It matters only for resolving multiple drivers on a net and for certain pad models.

```verilog
assign (strong1, weak0) y = a;     // strong 1, weak 0
bufif1 (pull0, pull1)  b1 (out, in, en);
```

RTL code virtually never needs strengths. They appear in library models and in the occasional tri-state pad model. Appendix E has the full syntax.

## 7.6 Dataflow style: what it is good for

| Good fit | Poor fit |
|---|---|
| Short equations, muxes, arithmetic | Multi-level logic with many intermediate signals |
| Signed arithmetic with explicit widths | Anything with state |
| Structural glue between instances | Reset/clock logic |
| Parameterised expressions | Priority encoders with many arms (use `case`) |

The habit that pays off: declare an intermediate `wire` for every meaningful value, name it, and give it the exact width it needs. A datapath written as ten named wires is debuggable; the same datapath as one 200-character expression is not.

# 8. Procedural Blocks and the Simulation Model

Procedural blocks are where Verilog stops looking like equations and starts looking like a program — which is exactly why they need care. `always` and `initial` describe processes: they are concurrent with each other, and each runs its statements in order *when it is triggered*.

## 8.1 `initial` and `always`

```verilog "The two procedural blocks (blocks.v)"
module blocks (
    input  wire clk,
    input  wire rst_n,
    input  wire d,
    output reg  q
);
    // Runs once at time 0. Simulation-only for synthesis purposes.
    initial begin
        $display("simulation started at %0t", $time);
    end

    // Runs forever, re-triggered by the event control.
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) q <= 1'b0;
        else        q <= d;
    end
endmodule
```

An `always` block must contain at least one timing control — a sensitivity list, a delay, or an event — otherwise it never yields and the simulator hangs in zero time. `initial` runs once and needs no event control.

| Block | Trigger | Synthesizable | Typical use |
|---|---|---|---|
| `always @(posedge clk)` | Clock edge | Yes — flip-flops | Sequential logic |
| `always @*` | Any input change | Yes — gates | Combinational logic |
| `always @(a or b or c)` | Listed signals | Yes, but fragile | Legacy combinational |
| `always #5 clk = ~clk` | Delay | No | Testbench clock |
| `initial` | Time 0, once | No (FPGA power-up only) | Testbench, memory init |

## 8.2 Sensitivity lists

The sensitivity list is the block's trigger condition, and for combinational logic it must name every signal the block *reads* — including signals read in `if` conditions and `case` selectors, not just the right-hand sides.

```verilog "The incomplete sensitivity list bug (sensitivity.v)"
// WRONG: b is read but not listed. In simulation, y does not update when b
// changes; synthesis builds the AND gate anyway. Sim/synth mismatch.
always @(a) y = a & b;

// RIGHT: wildcard covers everything read in the block (Verilog-2001).
always @* y = a & b;

// Also right, but manual and easy to break under maintenance.
always @(a or b) y = a & b;
```

> **Gotcha —** `always @*` includes signals read anywhere in the block, but it does **not** include signals read inside a function called by the block (in some tools) and it does not infer anything for variables assigned but never read. If a block reads a memory or a hierarchical signal, list it explicitly. And never use `always @*` for sequential logic: it has no clock edge, so the block becomes level-sensitive and infers latches.

## 8.3 The simulation model: time slots and regions

A simulator maintains an event queue. Each time step is divided into regions executed in a fixed order, and understanding that order explains every "why did `$display` print the old value?" question.

@@BLOCK title="Stratified event queue: one simulation time slot" spec="[Active events~blocking =, assign] --> [Inactive events~#0] --> [NBA region~non-blocking <= updates] --> [Postponed~$strobe, $monitor]"

| Region | What runs there | Consequence |
|---|---|---|
| Active | Blocking assignments, continuous assigns, evaluation of RHS | Order between blocks is arbitrary — races live here |
| Inactive | Zero-delay (`#0`) events | Used to force ordering; rarely needed |
| NBA | Updates scheduled by `<=` | All updates happen after all RHS evaluations |
| Postponed | `$strobe`, `$monitor`, `$dumpvars`-style read-out | Sees the settled value of the time step |

Within the active region, the simulator may execute ready blocks in any order. If two blocks write and read the same variable without a clock edge separating them, the result depends on that order: a **race**. The language does not define the order, so a race is a bug even when it "works" in your simulator.

```verilog "A race that every Verilog course warns about (race2.v)"
reg a, b;

initial begin          // Block A
    a = 0;
    b = 0;
    a = 1;
    b = a;             // b = 1: reads the new value of a
end

initial begin          // Block B
    #0;                // let block A finish first (undefined in general)
    $display("a=%b b=%b", a, b);
end
```

## 8.4 Blocking assignment semantics

`=` completes in one step: evaluate the right-hand side, update the left, continue to the next statement. Later statements in the same block see the new value.

```verilog "Blocking assignments execute in order (blocking_order.v)"
reg [7:0] x, y, z;

initial begin
    x = 8'd1;
    y = x;        // y = 1  (x already updated)
    z = y + 1;    // z = 2
end
```

That is exactly the semantics you want for combinational logic: intermediate values are computed in dependency order, as they would be in a chain of gates evaluated instantly.

## 8.5 Named blocks, local declarations and `disable`

A `begin : name ... end` block creates a scope, allows local declarations, and can be disabled.

```verilog "Named block with local variables (named_block.v)"
module named_block;
    reg [7:0] result;
    integer i;

    initial begin : search
        reg found;                 // local to this block
        found = 1'b0;
        for (i = 0; i < 8; i = i + 1) begin
            if (mem[i] == 8'hA5) begin
                result = i[7:0];
                found  = 1'b1;
                disable search;    // like `break`: leaves the named block
            end
        end
        if (!found) result = 8'hFF;
    end
endmodule
```

`disable` is the Verilog equivalent of `break`/`return`, but it is a simulation construct: synthesis tools either reject it or support only the simple loop-break case. For synthesizable code, restructure with a `found` flag instead.

## 8.6 Latches: the default that should never be the default

A combinational block that does not assign its output on every path infers **storage**. In simulation, the output simply holds its previous value; in hardware, that is a level-sensitive latch.

```verilog "Unintended latch, and three fixes (latches.v)"
// 1. LATCH: y not assigned when en == 0
always @* begin
    if (en) y = d;
end

// 2. Fix: complete the assignment
always @* begin
    if (en) y = d;
    else    y = 1'b0;
end

// 3. Fix: assign a default first, then override
always @* begin
    y = 1'b0;
    if (en) y = d;
end

// 4. LATCH by omission: case without default and not all values covered
always @* begin
    case (sel)             // 2-bit sel, only 3 arms: a latch for sel == 3
        2'd0: y = a;
        2'd1: y = b;
        2'd2: y = c;
    endcase
end
```

Latch inference is not always a bug — genuine latches exist in some low-power and gated-clock designs — but it is almost always unintentional, and it is one of the few problems that a good tool will tell you about explicitly ("inferred latch for signal y"). Listen to that warning. Chapter 25 has a full debugging procedure.

> **Rule —** Every output of a combinational block must be assigned on every possible path: a default at the top of the block, an `else` on every `if`, and a `default` on every `case`. Then no latch can be inferred, and simulation and synthesis agree.

# 9. Blocking and Non-Blocking Assignments

If you read only one chapter of this note, read this one. The choice between `=` and `<=` is the difference between describing combinational logic and describing registers, and getting it wrong produces designs that work in simulation and fail in silicon.

## 9.1 The two semantics

| | Blocking `=` | Non-blocking `<=` |
|---|---|---|
| Evaluation | RHS now | RHS now |
| Update | Immediately, before the next statement | At the end of the time step, after all RHS evaluations |
| Subsequent statements see | The new value | The old value |
| Models | Combinational logic | Registers (flip-flops) |
| Use in | `always @*` | `always @(posedge clk)` |
| Race risk when mixed | High | — |

The canonical demonstration:

```verilog "One block, two operators, two completely different circuits (shift2.v)"
module shift2 (
    input  wire clk,
    input  wire d,
    output reg  q1, q2, q3,   // non-blocking version
    output reg  r1, r2, r3    // blocking version
);

    // Non-blocking: three flops in series. Each takes the OLD value of
    // its predecessor, so a '1' takes three clocks to reach q3.
    always @(posedge clk) begin
        q1 <= d;
        q2 <= q1;
        q3 <= q2;
    end

    // Blocking: assignments complete in order, so all three see the new
    // value within the same clock. One flop, three names for it.
    always @(posedge clk) begin
        r1 = d;
        r2 = r1;
        r3 = r2;
    end
endmodule
```

@@WAVE title="Same stimulus, two assignment styles"
axis 0 8
clk: clk 2
d: sig 0=0 0.5=1 7=0
q1: sig 0=0 1=1
q2: sig 0=0 3=1
q3: sig 0=0 5=1
r1: sig 0=0 1=1
r2: sig 0=0 1=1
r3: sig 0=0 1=1

The figure shows the consequence: `q1`, `q2`, `q3` form a pipeline with one clock of delay each, while `r1`, `r2`, `r3` all change together. Both blocks compile, simulate and (in most tools) synthesise without errors. Only one of them is a shift register.

## 9.2 Why non-blocking exists

In a real circuit, all flip-flops sample their inputs at the same instant and update their outputs just after. Any ripple would have to happen inside the setup-hold window, which is exactly what a register prevents. `<=` models that: every right-hand side is evaluated with the values at the clock edge, then all left-hand sides update together.

This is what makes the classic register swap work:

```verilog "Swap two registers in one clock (swap.v)"
always @(posedge clk) begin
    a <= b;
    b <= a;      // reads the OLD a: a true swap
end

// With blocking assignments the same code destroys b:
always @(posedge clk) begin
    c = d;
    d = c;       // c already updated: d gets the new c, not a swap
end
```

## 9.3 The time-slot view

At the clock edge the simulator evaluates `q <= d` (RHS = 1), schedules the update in the NBA region, then applies it. Anything that reads `q` in the active region still sees the old value; anything in the postponed region (`$strobe`) sees the new one.

```verilog "Where the value is visible (nba_regions.v)"
always @(posedge clk) begin
    q <= d;
    $display("active region:  q = %b", q);      // old value
end

always @(posedge clk) begin
    $strobe("postponed:      q = %b", q);       // new value
end
```

That asymmetry is not a simulator quirk; it is the language's definition, and it is why `$strobe` is the right tool for printing registered values (Chapter 24).

## 9.4 The rules

| Rule | Why |
|---|---|
| Use `<=` in every edge-triggered block | Models simultaneous flop updates; avoids races between blocks |
| Use `=` in every combinational block (`always @*`) | Intermediate results must be visible to later statements |
| Never mix `=` and `<=` in the same block | Guarantees order-dependent, tool-dependent behaviour |
| Never assign the same variable from two blocks | Multiple drivers; the result is a race in simulation and an error in synthesis |
| Do not use `<=` in an `always @*` block | Legal, but the update is deferred, so intermediate values are stale — a classic half-written FSM bug |
| Compute next-state combinationally, register it separately | The one pattern that makes FSMs correct by construction (Chapter 18) |

```verilog "Mixing operators in one block: order-dependent and wrong (mixed.v)"
// The intent: a two-stage pipeline whose output is registered.
always @(posedge clk) begin
    tmp = d + 1;      // blocking: tmp updates now
    q  <= tmp;        // non-blocking: schedules the NEW tmp -> one stage, not two
end

// Correct: separate the combinational and sequential parts.
always @*        tmp_next = d + 1;      // combinational
always @(posedge clk) tmp <= tmp_next;  // stage 1
always @(posedge clk) q   <= tmp;       // stage 2
```

## 9.5 Non-blocking assignment is not a delay

`a <= b` does not mean "assign after one clock". It means "assign at the end of this time step". The clocking comes from the `always @(posedge clk)` around it.

```verilog
always @(posedge clk) a <= b;    // one clock of delay: registered
always @*             a <= b;    // combinational, just deferred within the time step
always @(posedge clk) a <= #2 b; // registered, plus a 2-unit output delay (sim only)
```

The third form is an **intra-assignment delay**: `b` is sampled at the edge, and the update is applied 2 time units later. It is used in gate-level models to emulate clock-to-output delay, not in RTL.

## 9.6 A checklist that prevents the whole class of bugs

- Combinational `always` → sensitivity `@*`, assignments `=`, every output assigned on every path.
- Sequential `always` → sensitivity `posedge clk` (plus async reset if used), assignments `<=`.
- One variable, one block, one clock.
- Next-state and outputs computed combinationally; state registered separately.
- No `#` delays, no `initial`, no `$display` inside RTL.
- If a block contains both `=` and `<=`, split it into two blocks.

# 10. Control Flow, Case Statements and Loops

Procedural control flow looks like C and behaves like a hardware description. Every `if` becomes a priority, every `case` a multiplexer or decoder, and every loop is unrolled into replicated hardware.

## 10.1 `if` / `else`

```verilog "Priority logic with if/else (priority.v)"
always @* begin
    grant = 4'b0000;                 // default: no grant (prevents latches)
    if      (req[0]) grant = 4'b0001;
    else if (req[1]) grant = 4'b0010;
    else if (req[2]) grant = 4'b0100;
    else if (req[3]) grant = 4'b1000;
end
```

Written this way the result is a **priority encoder**: `req[0]` wins. The `default` first is not cosmetic — without it, the block would infer a latch for the case `req == 0`.

## 10.2 `case`, `casez`, `casex`, `endcase`

```verilog "The three case variants (case_kinds.v)"
always @* begin
    case (opcode[2:0])
        3'b000:  y = a + b;
        3'b001:  y = a - b;
        3'b010:  y = a & b;
        3'b011:  y = a | b;
        3'b100:  y = a ^ b;
        default: y = 8'h00;      // required: prevents a latch
    endcase
end

// casez: '?' (or 'z') bits are don't-cares
always @* begin
    casez (instr)
        8'b0000_????: kind = 2'd0;   // arithmetic
        8'b0001_????: kind = 2'd1;   // logic
        default:      kind = 2'd3;
    endcase
end

// casex: 'x' and 'z' are don't-cares -- dangerous in RTL
always @* begin
    casex (instr)                    // an x in the *signal* now matches anything
        8'b0000_xxxx: kind = 2'd0;
        default:      kind = 2'd3;
    endcase
end
```

| Form | Wildcards | Use |
|---|---|---|
| `case` | None; `x`/`z` must match exactly | Default choice for RTL |
| `casez` | `?` and `z` in the *case items* | Instruction decode, truth-table logic |
| `casex` | `x` and `z` in items **and** in the expression | Avoid: an uninitialised signal matches anything |

> **Warning —** `casex` treats an `x` in the *selecting expression* as a wildcard. A reset bug that leaves `state` as `x` will therefore match the first `casex` arm and silently look "handled" in simulation instead of propagating as an obvious failure. Use `casez` with explicit `?` when you want wildcards, and plain `case` everywhere else.

Two habits make `case` safe: always include `default`, and put the `default` last so priority is visually obvious. If you genuinely want "unreachable means don't care", assign `x` in the default branch — it propagates in simulation and lets synthesis optimise freely.

## 10.3 `case` inside always, `unique`/`priority` elsewhere

SystemVerilog adds `unique case` and `priority case` that make the tool check exhaustiveness and overlap. In plain Verilog, those checks come from lint, and the manual rule is: one `default`, no overlapping arms.

## 10.4 Loops

| Loop | Semantics | Synthesizable |
|---|---|---|
| `for (init; cond; step)` | Unrolled; iteration count must be constant at elaboration | Yes, if bounds are constant |
| `while (cond)` | Simulation loop; unbounded hardware | Rarely (fixed-trip only) |
| `repeat (n)` | Repeat a statement n times | No (simulation/testbench) |
| `forever` | Infinite loop | No (testbench clocks) |

```verilog "Loop forms in synthesizable and testbench code (loops.v)"
integer i;

// Combinational loop over a vector: unrolled into parallel logic
always @* begin
    parity = 1'b0;
    for (i = 0; i < 8; i = i + 1)
        parity = parity ^ data[i];
end

// Sequential: clear an array in one cycle (becomes a wide parallel clear)
always @(posedge clk)
    for (i = 0; i < 8; i = i + 1) mem[i] <= {W{1'b0}};

// Testbench only: repeat and forever
initial begin
    repeat (10) @(posedge clk);          // wait 10 clocks
    forever #5 clk = ~clk;               // a clock generator
end
```

> **Definition —** "Unrolling" means the synthesiser replicates the loop body once per iteration and wires the copies together. A `for` loop with 64 iterations is 64 copies of the hardware, evaluated in parallel — not 64 sequential steps. A loop bound that is not constant cannot be unrolled and is therefore not synthesizable.

## 10.5 `disable` and loop exits

Verilog has no `break`. Use `disable` on a named block (simulation), or restructure the logic with a `found` flag (synthesis).

```verilog "Breaking out of a search loop (search_loop.v)"
reg found;
integer k;

always @* begin
    found = 1'b0;
    index = 3'd0;
    for (k = 0; k < 8; k = k + 1) begin
        if (!found && valid[k]) begin
            found = 1'b1;
            index = k[2:0];       // records the lowest set bit
        end
    end
end
```

## 10.6 Loops versus `generate` loops

Both replicate hardware, at different levels:

| | Procedural `for` | `generate for` |
|---|---|---|
| Elaborates | Inside an `always`/`initial` | In the module body |
| Creates | Repeated statements, one block | Repeated instances, wires, always blocks |
| Can instantiate modules | No | Yes |
| Loop variable | `integer` | `genvar` |
| Typical use | Operating on vector bits | Instantiating N copies of a module |

```verilog "Generate loop for a parameterised adder tree (adder_tree.v)"
module adder_tree #(parameter integer N = 4) (
    input  wire [7:0] in [0:N-1],
    output wire [7:0] sum
);
    wire [7:0] partial [0:N];      // array of nets (Verilog-2001)
    assign partial[0] = 8'd0;

    genvar i;
    generate
        for (i = 0; i < N; i = i + 1) begin : g_add
            assign partial[i+1] = partial[i] + in[i];
        end
    endgenerate

    assign sum = partial[N];
endmodule
```

The generate version elaborates N adders in a chain; a procedural loop inside one `always` would give the same chain but could not accept module instances or per-iteration wires.

# 11. Tasks and Functions

Tasks and functions factor procedural code into named units. They differ in three ways that matter: functions must execute in zero time, must return a value, and cannot contain timing controls.

## 11.1 Functions

A function is combinational logic with a name. It cannot contain `#`, `@`, `wait` or an `always` block, must have at least one input, and returns exactly one value through its name.

```verilog "A parity function and its use (parity_fn.v)"
module parity_fn (
    input  wire [15:0] data,
    output wire        par
);
    function automatic parity;
        input [15:0] value;
        integer i;
        begin
            parity = 1'b0;
            for (i = 0; i < 16; i = i + 1)
                parity = parity ^ value[i];
        end
    endfunction

    assign par = parity(data);       // called like an expression
endmodule
```

`automatic` gives the function fresh storage on every call, which is required for recursion and for re-entrant use (for example, calling from two different `always` blocks). Without it, locals are static and shared — a classic testbench bug, and in synthesizable code a source of simulation/synthesis mismatch.

Functions may be declared with a return type, including `signed`, and may return vectors:

```verilog "A signed function with a declared width (sat_add.v)"
module sat_add (
    input  wire signed [7:0] a, b,
    output wire signed [7:0] sum
);
    function signed [7:0] saturate;
        input signed [8:0] wide;
        begin
            if (wide > 9'sd127)       saturate = 8'sd127;
            else if (wide < -9'sd128) saturate = -8'sd128;
            else                      saturate = wide[7:0];
        end
    endfunction

    assign sum = saturate(a + b);    // 9-bit context inside the function
endmodule
```

## 11.2 Tasks

A task can contain timing controls, can have zero or more outputs, and returns nothing. It is procedural code, not an expression, so it can only be called from a procedural block.

```verilog "A task with timing control (task_basic.v)"
module task_basic;
    reg [7:0] data;
    reg       wr;

    task write_byte;
        input [7:0] value;
        begin
            data = value;            // drive the bus
            wr   = 1'b1;
            #10 wr = 1'b0;           // pulse the strobe: testbench only
        end
    endtask

    initial begin
        write_byte(8'hA5);
        write_byte(8'h5A);
    end
endmodule
```

| | Function | Task |
|---|---|---|
| Returns a value | Yes, through its name | No (outputs only) |
| Timing controls | Forbidden | Allowed |
| Can call a task | No | Yes |
| Called from expressions | Yes | No |
| Synthesizable | Yes, if no timing | Only if no timing controls |
| Minimum arguments | One input | Zero or more |
| Recursion | Only with `automatic` | Only with `automatic` |

## 11.3 When to use each

- Use a **function** for a pure computation you want to write once and call in several places: parity, Gray-code conversion, priority encode, saturation arithmetic. It reads like an operator and keeps expressions short.
- Use a **task** in a testbench for a sequence of bus operations: `write(addr, data)`, `read(addr)`, `reset_dut()`. Tasks make testbenches readable and reusable.
- In RTL, prefer functions. A task with no timing still confuses tools that treat tasks as testbench constructs.

## 11.4 Recursion and `automatic`

```verilog "Recursive function requires automatic storage (popcount.v)"
function automatic integer popcount;
    input [7:0] v;
    begin
        if (v == 8'd0) popcount = 0;
        else           popcount = v[0] + popcount(v >> 1);
    end
endfunction
```

Recursion cannot be unrolled by synthesis and is not synthesizable — it is a simulation convenience. `automatic` still matters for correctness in testbenches, where the same task may be invoked from concurrent threads.

> **Gotcha —** In Verilog-95, all tasks and functions are static; local variables are shared between calls. If a task is called from two `initial` blocks that interleave, they corrupt each other's locals. Verilog-2001's `automatic` fixes this, and there is no downside in testbench code.

## 11.5 Functions in declarations and constants

A function with constant arguments may be used where a constant is expected — a powerful way to build parameterised tables:

```verilog "A constant function used to compute a parameter (const_fn.v)"
function integer log2_ceil;
    input integer value;
    integer v;
    begin
        v = value - 1;
        for (log2_ceil = 0; v > 0; log2_ceil = log2_ceil + 1)
            v = v >> 1;
    end
endfunction

localparam integer FIFO_DEPTH = 200;
localparam integer ADDR_WIDTH = log2_ceil(FIFO_DEPTH);   // 8
```
