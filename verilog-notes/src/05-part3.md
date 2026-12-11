@@PART 3|Design patterns|The blocks you will write again and again: multiplexers, adders, registers, counters, FSMs, memories, FIFOs, clock-domain crossing and I/O.

# 15. Combinational Building Blocks

Combinational logic is a pure function: outputs depend only on the current inputs. Every block in this chapter is written to assign every output on every path, so nothing is inferred that you did not ask for.

## 15.1 Multiplexers

| Function | Idiom |
|---|---|
| 2:1 | `assign y = sel ? a : b;` |
| 4:1 | `case` on `sel`, or nested `?:` |
| Wide (N:1) | `case`, or index a concatenation |
| One-hot select | AND-OR of `sel[i] & d[i]` |

```verilog "A parameterised N:1 multiplexer (mux_n.v)"
module mux_n #(parameter integer W = 8, parameter integer N = 4) (
    input  wire [N*W-1:0] din,     // N words of W bits, packed
    input  wire [N-1:0]   sel,     // one-hot select
    output wire [W-1:0]   dout
);
    integer i;
    reg [W-1:0] tmp;

    always @* begin
        tmp = {W{1'b0}};
        for (i = 0; i < N; i = i + 1)
            if (sel[i]) tmp = din[i*W +: W];   // indexed part-select
    end

    assign dout = tmp;
endmodule
```

A one-hot select written as an OR of ANDs synthesises to exactly the intended AND-OR mux; written as an `if` chain it becomes a priority mux. Both are fine, but they are not the same hardware — the priority version has a longer critical path through the last input.

## 15.2 Decoders and encoders

```verilog "Decoder, priority encoder and one-hot encoder (codec.v)"
module decoder3to8 (
    input  wire [2:0] sel,
    input  wire       en,
    output reg  [7:0] y
);
    always @* begin
        y = 8'b0;
        if (en) y[sel] = 1'b1;      // one-hot output; en gates it off
    end
endmodule

module priority_encoder8 (
    input  wire [7:0] req,
    output reg  [2:0] idx,
    output reg        valid
);
    integer i;
    always @* begin
        idx   = 3'd0;
        valid = 1'b0;
        for (i = 7; i >= 0; i = i - 1)
            if (req[i]) begin
                idx   = i[2:0];
                valid = 1'b1;
            end
    end
endmodule
```

`y[sel] = 1'b1` is a variable index into a vector: legal, and it synthesises to a decoder. The priority encoder loops from the top so the highest set bit wins; the loop is fully unrolled.

## 15.3 Adders and subtractors

```verilog "Three adder styles (adders.v)"
// 1. Behavioural: let synthesis choose the architecture
module add_behav #(parameter integer W = 16) (
    input  wire [W-1:0] a, b,
    input  wire         cin,
    output wire [W-1:0] sum,
    output wire         cout,
    output wire [W:0]   sum_ext
);
    assign sum_ext = {1'b0, a} + {1'b0, b} + cin;   // W+1 bits, no truncation
    assign sum     = sum_ext[W-1:0];
    assign cout    = sum_ext[W];
endmodule

// 2. Ripple carry: explicit, slow, useful for teaching
module add_ripple #(parameter integer W = 8) (
    input  wire [W-1:0] a, b,
    input  wire         cin,
    output wire [W-1:0] sum,
    output wire         cout
);
    wire [W:0] c;
    assign c[0] = cin;
    genvar i;
    generate
        for (i = 0; i < W; i = i + 1) begin : g_bit
            assign sum[i]   = a[i] ^ b[i] ^ c[i];
            assign c[i+1]   = (a[i] & b[i]) | (a[i] & c[i]) | (b[i] & c[i]);
        end
    endgenerate
    assign cout = c[W];
endmodule

// 3. Two's complement subtractor: a + ~b + 1
module sub_behav #(parameter integer W = 16) (
    input  wire [W-1:0] a, b,
    output wire [W-1:0] diff,
    output wire         borrow
);
    wire [W:0] r = {1'b0, a} - {1'b0, b};
    assign diff   = r[W-1:0];
    assign borrow = r[W];
endmodule
```

In practice you never write the ripple adder: `assign {cout, sum} = a + b;` lets the synthesiser pick a carry-lookahead or a dedicated carry chain, which is faster and smaller than anything hand-written. The explicit versions exist to show what the operator expands to.

## 15.4 Comparators and ALUs

```verilog "A small ALU (alu_simple.v)"
module alu_simple #(parameter integer W = 8) (
    input  wire [W-1:0] a, b,
    input  wire [2:0]   op,
    output reg  [W-1:0] y,
    output reg          zero,
    output reg          carry
);
    reg [W:0] wide;

    always @* begin
        wide  = {(W+1){1'b0}};
        carry = 1'b0;
        case (op)
            3'd0:    wide  = {1'b0, a} + {1'b0, b};   // ADD
            3'd1:    wide  = {1'b0, a} - {1'b0, b};   // SUB
            3'd2:    y     = a & b;                   // AND
            3'd3:    y     = a | b;                   // OR
            3'd4:    y     = a ^ b;                   // XOR
            3'd5:    y     = a << b[2:0];             // SHL
            3'd6:    y     = a >> b[2:0];             // SHR
            default: y     = {W{1'b0}};               // default avoids a latch
        endcase
        if (op <= 3'd1) begin
            y     = wide[W-1:0];
            carry = wide[W];
        end
        zero = (y == {W{1'b0}});
    end
endmodule
```

The `default` in the `case` covers op = 7, so `y` is always assigned — and the later `if` overwrites `y` for ADD/SUB. Both assignments happen in the same block, so this is still a single combinational function with no latch.

## 15.5 Parity, bit reversal and shifters

```verilog "Parity, reversal, and a barrel shifter (bitops.v)"
module bitops #(parameter integer W = 8) (
    input  wire [W-1:0] d,
    input  wire [3:0]   sh,
    output wire         parity,
    output wire [W-1:0] reversed,
    output wire [W-1:0] barrel_left,
    output wire [W-1:0] barrel_right
);
    assign parity = ^d;

    genvar i;
    generate
        for (i = 0; i < W; i = i + 1) begin : g_rev
            assign reversed[i] = d[W-1-i];
        end
    endgenerate

    // A shift by a variable amount is a barrel shifter: log2(W) mux stages.
    assign barrel_left  = d << sh;
    assign barrel_right = d >> sh;
endmodule
```

## 15.6 Combinational building-block checklist

- Every output assigned on every path (default first, `else` always, `default` in `case`).
- Sensitivity list `@*`, never a hand-written list.
- Blocking assignments only.
- Widths explicit; no expression relies on implicit extension.
- No `#` delays, no `$display`, no `initial`.
- If a signal is assigned in two branches, make sure they are mutually exclusive.

# 16. Registers, Counters and Shift Registers

Sequential logic is the half of a design with state. Every block in this chapter follows the same skeleton: a clock edge, an optional asynchronous reset, and non-blocking assignments.

## 16.1 The D flip-flop, four ways

```verilog "Reset and enable variants (fragment)"
// 1. Plain flop
always @(posedge clk) q1 <= d;

// 2. Asynchronous reset (reset takes effect immediately, even without a clock)
always @(posedge clk or negedge rst_n)
    if (!rst_n) q2 <= 1'b0;
    else        q2 <= d;

// 3. Synchronous reset (reset is sampled at the clock edge)
always @(posedge clk)
    if (!rst_n) q3 <= 1'b0;
    else        q3 <= d;

// 4. Enable plus asynchronous reset
always @(posedge clk or negedge rst_n)
    if (!rst_n)  q4 <= 1'b0;
    else if (en) q4 <= d;          // no else: q4 holds when en is low
end
```

| Reset style | Sensitivity list | Advantage | Cost |
|---|---|---|---|
| Asynchronous | `posedge clk or negedge rst_n` | Works without a clock; reset on power-up | Needs reset synchronisation on release (Chapter 20) |
| Synchronous | `posedge clk` | No metastability risk; smaller in ASICs | Requires a running clock |
| None | `posedge clk` | Smallest | Undefined power-up state |

> **Rule —** Use asynchronous assertion with synchronous de-assertion for chip-level resets, and use the same style consistently across a clock domain. Never mix: a flop with async reset driven by a synchronously generated reset still needs the reset to meet recovery/removal timing.

## 16.2 Registers with load and enable

```verilog "An 8-bit register with load, enable and clear (reg8.v)"
module reg8 (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       load,
    input  wire       en,
    input  wire [7:0] din,
    output reg  [7:0] dout
);
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)       dout <= 8'h00;
        else if (load)    dout <= din;
        else if (en)      dout <= dout + 8'd1;   // increment when enabled
    end
endmodule
```

The `if/else if` chain gives priority: reset beats load, load beats enable. That priority is real hardware (a cascade of muxes) and should be deliberate. Reordering the branches changes both the logic and the timing.

## 16.3 Counters

```verilog "Up, up/down, modulo-N and Gray counters (counters.v)"
// Simple up counter with wrap
module counter_up #(parameter integer W = 8) (
    input  wire         clk, rst_n, en,
    output reg  [W-1:0] count,
    output wire         wrap
);
    assign wrap = (count == {W{1'b1}});
    always @(posedge clk or negedge rst_n)
        if (!rst_n)  count <= {W{1'b0}};
        else if (en) count <= count + 1'b1;
endmodule

// Up/down counter
module counter_ud #(parameter integer W = 8) (
    input  wire         clk, rst_n, en, up,
    output reg  [W-1:0] count
);
    always @(posedge clk or negedge rst_n)
        if (!rst_n)  count <= {W{1'b0}};
        else if (en) count <= up ? count + 1'b1 : count - 1'b1;
endmodule

// Modulo-N counter: counts 0..N-1 and wraps
module counter_mod #(parameter integer W = 8, parameter integer N = 10) (
    input  wire         clk, rst_n, en,
    output reg  [W-1:0] count,
    output wire         tick
);
    assign tick = (count == N - 1);
    always @(posedge clk or negedge rst_n)
        if (!rst_n)  count <= {W{1'b0}};
        else if (en) count <= tick ? {W{1'b0}} : count + 1'b1;
endmodule

// Gray-code counter: only one bit changes per step
module counter_gray #(parameter integer W = 8) (
    input  wire         clk, rst_n, en,
    output reg  [W-1:0] gray
);
    reg [W-1:0] bin;
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            bin  <= {W{1'b0}};
            gray <= {W{1'b0}};
        end else if (en) begin
            bin  <= bin + 1'b1;
            gray <= (bin + 1'b1) ^ ((bin + 1'b1) >> 1);   // bin2gray of next value
        end
    end
endmodule
```

The Gray counter is the standard tool for crossing a counter between clock domains (Chapter 20): because only one bit changes per increment, a sampled value is always either the old or the new count, never a mixture.

## 16.4 Shift registers

```verilog "SISO, SIPO and PISO shift registers (shift_regs.v)"
// Serial in, serial out — a delay line
module siso #(parameter integer N = 8) (
    input  wire clk, rst_n, din,
    output wire dout
);
    reg [N-1:0] sr;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) sr <= {N{1'b0}};
        else        sr <= {sr[N-2:0], din};
    assign dout = sr[N-1];
endmodule

// Serial in, parallel out — deserialiser with a valid strobe
module sipo #(parameter integer N = 8) (
    input  wire         clk, rst_n, din, shift,
    output reg  [N-1:0] dout,
    output reg          full
);
    reg [N-1:0] sr;
    reg [$clog2(N):0] cnt;
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            sr <= {N{1'b0}}; cnt <= 0; full <= 1'b0;
        end else if (shift) begin
            sr   <= {sr[N-2:0], din};
            cnt  <= cnt + 1'b1;
            full <= (cnt == N-1);
        end else begin
            full <= 1'b0;
        end
    end
    always @(posedge clk) dout <= sr;
endmodule

// Parallel in, serial out — serialiser
module piso #(parameter integer N = 8) (
    input  wire         clk, rst_n, load, shift,
    input  wire [N-1:0] din,
    output wire         dout
);
    reg [N-1:0] sr;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) sr <= {N{1'b0}};
        else if (load)  sr <= din;
        else if (shift) sr <= {1'b0, sr[N-1:1]};
    assign dout = sr[0];
endmodule
```

## 16.5 Linear-feedback shift registers

```verilog "An 8-bit maximal-length LFSR (lfsr8.v)"
module lfsr8 (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       en,
    output reg  [7:0] q
);
    // x^8 + x^6 + x^5 + x^4 + 1 — the classic 8-bit maximal-length polynomial
    wire feedback = q[7] ^ q[5] ^ q[4] ^ q[3];

    always @(posedge clk or negedge rst_n)
        if (!rst_n)  q <= 8'h01;            // seed must be non-zero
        else if (en) q <= {q[6:0], feedback};
endmodule
```

An LFSR cycles through 2^N − 1 states (all except zero) when the polynomial is primitive. It is the cheapest pseudo-random generator in hardware and the basis of CRC calculation, BIST and scrambling. Seed it with a non-zero value: zero is a fixed point, and the register will stay there forever.

## 16.6 Edges, pulses and debouncing

```verilog "Rising-edge detector and a counter-based debouncer (edge_debounce.v)"
module edge_detect (
    input  wire clk, rst_n, level,
    output wire rising,
    output wire falling,
    output wire any_edge
);
    reg lvl_d;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) lvl_d <= 1'b0;
        else        lvl_d <= level;

    assign rising   = level & ~lvl_d;
    assign falling  = ~level & lvl_d;
    assign any_edge = level ^ lvl_d;
endmodule

module debounce #(parameter integer CNT_W = 16) (
    input  wire clk, rst_n, noisy,
    output reg  clean
);
    reg [CNT_W-1:0] cnt;
    reg             sync0, sync1;

    // 1. two-flop synchroniser: the input is asynchronous
    always @(posedge clk or negedge rst_n)
        if (!rst_n) begin sync0 <= 1'b0; sync1 <= 1'b0; end
        else        begin sync0 <= noisy; sync1 <= sync0; end

    // 2. integrate: only change the output when the input has been stable
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            cnt   <= {CNT_W{1'b0}};
            clean <= 1'b0;
        end else if (sync1 == clean) begin
            cnt <= {CNT_W{1'b0}};
        end else if (cnt == {CNT_W{1'b1}}) begin
            clean <= sync1;
            cnt   <= {CNT_W{1'b0}};
        end else begin
            cnt <= cnt + 1'b1;
        end
    end
endmodule
```

## 16.7 Clock enables, not divided clocks

```verilog "A tick generator is safer than a derived clock (tick_gen.v)"
module tick_gen #(parameter integer DIV = 100) (
    input  wire clk, rst_n,
    output reg  tick            // one-cycle pulse every DIV clocks
);
    localparam integer W = $clog2(DIV);
    reg [W-1:0] cnt;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            cnt  <= {W{1'b0}};
            tick <= 1'b0;
        end else if (cnt == DIV - 1) begin
            cnt  <= {W{1'b0}};
            tick <= 1'b1;
        end else begin
            cnt  <= cnt + 1'b1;
            tick <= 1'b0;
        end
    end
endmodule
```

> **Rule —** Do not create a new clock by dividing an existing one and then clocking logic with it. Derived clocks are hard to constrain, arrive at different flops with different skew, and break timing analysis. Generate a one-cycle **enable** instead and gate the logic with it (`if (tick) q <= d;`). Every major vendor coding guideline says the same thing for a reason.

# 17. Memories, ROM and Register Files

Memories are the one place where Verilog syntax maps to a dedicated hardware resource: block RAM in FPGAs, compiled SRAM macros in ASICs. The recognition patterns are narrow, so writing them correctly the first time matters.

## 17.1 A single-port synchronous RAM

```verilog "Inferring block RAM (ram_sp.v)"
module ram_sp #(
    parameter integer WIDTH = 32,
    parameter integer DEPTH = 1024,
    parameter         INIT_FILE = ""
) (
    input  wire                     clk,
    input  wire                     we,
    input  wire [$clog2(DEPTH)-1:0] addr,
    input  wire [WIDTH-1:0]         wdata,
    output reg  [WIDTH-1:0]         rdata
);
    reg [WIDTH-1:0] mem [0:DEPTH-1];
    integer i;

    initial begin
        if (INIT_FILE != "") begin
            $readmemh(INIT_FILE, mem);
        end else begin
            for (i = 0; i < DEPTH; i = i + 1) mem[i] = {WIDTH{1'b0}};
        end
    end

    always @(posedge clk) begin
        if (we) mem[addr] <= wdata;   // write
        rdata <= mem[addr];           // synchronous read
    end
endmodule
```

Four rules make the difference between a RAM and a mountain of flip-flops:

| Rule | Why |
|---|---|
| Reads and writes are inside one `posedge clk` block | The memory must be synchronous to map to block RAM |
| The address is registered by the RAM, not by you | `rdata <= mem[addr]` is the inference pattern |
| No reset on the memory array | Block RAM has no reset; resetting it forces registers |
| `initial`/`$readmemh` only for contents, never for logic | FPGA tools use it to initialise the bitstream |

> **Gotcha —** `assign rdata = mem[addr];` (an asynchronous read) may infer a small distributed RAM or a pile of muxes, never block RAM. If a tool reports "distributed RAM" for a 4 Kbit array, this is why.

## 17.2 Read-during-write behaviour

When you write and read the same address in the same cycle, the result depends on the coding order and the tool:

```verilog "Write-first, read-first and don't-care modes (ram_modes.v)"
// Read-first: the read returns the OLD contents
always @(posedge clk) begin
    if (we) mem[addr] <= wdata;
    rdata <= mem[addr];
end

// Write-first (transparent): the read returns the NEW data
always @(posedge clk) begin
    if (we) begin
        mem[addr]  <= wdata;
        rdata      <= wdata;      // bypass
    end else begin
        rdata <= mem[addr];
    end
end

// No-change: the read output holds its value when writing
always @(posedge clk) begin
    if (we) mem[addr] <= wdata;
    else    rdata <= mem[addr];
end
```

Each mode maps to a different RAM primitive configuration. Pick deliberately and document it; a design that silently changes from read-first to write-first when the tool changes produces rare, painful bugs.

## 17.3 Simple dual-port and true dual-port RAM

```verilog "Two-clock simple dual-port RAM (ram_sdp.v)"
module ram_sdp #(
    parameter integer WIDTH = 16,
    parameter integer DEPTH = 512
) (
    input  wire                     wclk,
    input  wire                     we,
    input  wire [$clog2(DEPTH)-1:0] waddr,
    input  wire [WIDTH-1:0]         wdata,
    input  wire                     rclk,
    input  wire [$clog2(DEPTH)-1:0] raddr,
    output reg  [WIDTH-1:0]         rdata
);
    reg [WIDTH-1:0] mem [0:DEPTH-1];

    always @(posedge wclk) if (we) mem[waddr] <= wdata;
    always @(posedge rclk) rdata <= mem[raddr];
endmodule
```

Two clocks on one array is what a true dual-port (or simple dual-port) block RAM provides. A third port does not exist: if you need two writes and two reads, you need two memories or an arbitration scheme.

## 17.4 ROM and lookup tables

```verilog "A ROM with contents loaded from a file (rom_sync.v)"
module rom_sync #(
    parameter integer WIDTH = 8,
    parameter integer DEPTH = 256,
    parameter         FILE  = "rom.hex"
) (
    input  wire                     clk,
    input  wire [$clog2(DEPTH)-1:0] addr,
    output reg  [WIDTH-1:0]         dout
);
    reg [WIDTH-1:0] rom [0:DEPTH-1];

    initial $readmemh(FILE, rom);       // must match the file's word width

    always @(posedge clk) dout <= rom[addr];
endmodule
```

For small tables, a `case` statement is often better than a memory: it synthesises to logic that the optimiser can constant-fold, and it needs no memory resource. The crossover is around 16–64 entries depending on the device.

## 17.5 Register files

```verilog "A 2-read, 1-write register file (regfile.v)"
module regfile #(
    parameter integer WIDTH = 32,
    parameter integer DEPTH = 32
) (
    input  wire                     clk,
    input  wire                     we,
    input  wire [$clog2(DEPTH)-1:0] waddr,
    input  wire [WIDTH-1:0]         wdata,
    input  wire [$clog2(DEPTH)-1:0] raddr_a,
    input  wire [$clog2(DEPTH)-1:0] raddr_b,
    output wire [WIDTH-1:0]         rdata_a,
    output wire [WIDTH-1:0]         rdata_b
);
    reg [WIDTH-1:0] regs [0:DEPTH-1];

    always @(posedge clk) if (we) regs[waddr] <= wdata;

    // Asynchronous reads: a multiported register file is built from
    // flip-flops and muxes, not from block RAM.
    assign rdata_a = regs[raddr_a];
    assign rdata_b = regs[raddr_b];
endmodule
```

A register file with two asynchronous read ports and one write port maps to LUT RAM or flip-flops with muxes, which is the right structure for a CPU register file. If you add a third read port, cost grows roughly linearly; block RAM would not help, because block RAM has at most two ports.

## 17.6 Memory inference checklist

- One clocked block per port; no asynchronous resets on memory.
- Address and data widths sized from parameters with `$clog2`.
- No initial value on `rdata` if you want block-RAM inference (the RAM output register is not resettable).
- Read-during-write behaviour chosen and documented.
- Initialise contents with `$readmemh`/`$readmemb`, and keep the file in the project, not in `/tmp`.
- Check the synthesis log: it names every inferred memory and its type.

# 18. Finite State Machines

A finite state machine is a register that holds a state, combinational logic that computes the next state, and logic that computes the outputs. Verilog does not have a state machine construct; you write the three pieces, and the quality of the result depends on how you split them.

## 18.1 Moore and Mealy

| | Output depends on | Latency | Typical use |
|---|---|---|---|
| **Moore** | State only | Output valid one cycle after entry (or immediately, if decoded combinationally) | Control sequences, safe defaults |
| **Mealy** | State and inputs | Reacts in the same cycle as the input | Protocol responses, fewer states |

Moore machines are safer — an output never glitches because an input changed — and Mealy machines are faster and smaller. Most control logic is Moore with registered outputs; protocol handlers often need Mealy.

## 18.2 The three-block style

The pattern that makes FSMs correct by construction separates three concerns into three `always` blocks:

```verilog "A sequence detector for 1011 (seq_detect_1011.v)"
module seq_detect_1011 (
    input  wire clk,
    input  wire rst_n,
    input  wire din,
    output reg  detected           // Mealy: pulses on the completing bit
);
    localparam [1:0] S_IDLE = 2'd0,   // no prefix matched
                     S_1    = 2'd1,   // matched "1"
                     S_10   = 2'd2,   // matched "10"
                     S_101  = 2'd3;   // matched "101"

    reg [1:0] state, next_state;

    // 1. State register: the only sequential part
    always @(posedge clk or negedge rst_n)
        if (!rst_n) state <= S_IDLE;
        else        state <= next_state;

    // 2. Next-state logic: pure combinational
    always @* begin
        next_state = state;                  // default: stay
        case (state)
            S_IDLE: next_state = din ? S_1   : S_IDLE;
            S_1:    next_state = din ? S_1   : S_10;
            S_10:   next_state = din ? S_101 : S_IDLE;
            S_101:  next_state = din ? S_1   : S_10;
            default: next_state = S_IDLE;
        endcase
    end

    // 3. Output logic: combinational Mealy output
    always @* begin
        detected = (state == S_101) && din;
    end
endmodule
```

Three blocks, three responsibilities: the register never computes anything, the next-state block never assigns `state`, and the output block reads both. This split is why the FSM can be reviewed against a state diagram line by line.

## 18.3 A Moore FSM: traffic light

```verilog "A Moore traffic light with a cycle counter (traffic_light.v)"
module traffic_light (
    input  wire clk,
    input  wire rst_n,
    input  wire tick,                  // one-cycle pulse, e.g. every second
    output reg  red,
    output reg  yellow,
    output reg  green
);
    localparam [1:0] S_RED    = 2'd0,
                     S_GREEN  = 2'd1,
                     S_YELLOW = 2'd2;

    reg [1:0]  state, next_state;
    reg [3:0]  timer;

    // state register
    always @(posedge clk or negedge rst_n)
        if (!rst_n) state <= S_RED;
        else        state <= next_state;

    // state duration in ticks
    function [3:0] duration;
        input [1:0] st;
        begin
            case (st)
                S_RED:   duration = 4'd9;   // 10 ticks of red
                S_GREEN: duration = 4'd7;   // 8 ticks of green
                default: duration = 4'd2;   // 3 ticks of yellow
            endcase
        end
    endfunction

    // timer: reloaded when the state changes, decremented on each tick
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)                       timer <= 4'd9;
        else if (state != next_state)     timer <= duration(next_state);
        else if (tick && timer != 4'd0)   timer <= timer - 1'b1;
    end

    always @* begin
        next_state = state;
        if (timer == 4'd0) begin
            case (state)
                S_RED:    next_state = S_GREEN;
                S_GREEN:  next_state = S_YELLOW;
                S_YELLOW: next_state = S_RED;
                default:  next_state = S_RED;
            endcase
        end
    end

    // Moore outputs: depend only on state
    always @* begin
        red    = (state == S_RED);
        green  = (state == S_GREEN);
        yellow = (state == S_YELLOW);
    end
endmodule
```

Note the deliberate split: the timer is a separate register from the state, and it is loaded on entry to a state. Encoding the timeout in the state (WAIT_RED, WAIT_GREEN…) is another valid style; separate counters keep the state graph small.

## 18.4 State encoding

| Encoding | Bits for N states | Decode logic | Speed | Notes |
|---|---|---|---|---|
| Binary/sequential | ⌈log2 N⌉ | Complex | Slower | Smallest state register |
| Gray | ⌈log2 N⌉ | Complex | Medium | One bit changes per transition |
| One-hot | N | Trivial (one bit per state) | Fastest | Standard for FPGA |
| Johnson | N/2 | Medium | Medium | Ring counter with inverted feedback |

```verilog "One-hot encoding written by hand (fsm_onehot.v)"
localparam [3:0] S_IDLE  = 4'b0001,
                 S_START = 4'b0010,
                 S_RUN   = 4'b0100,
                 S_DONE  = 4'b1000;

reg [3:0] state, next_state;

always @(posedge clk or negedge rst_n)
    if (!rst_n) state <= S_IDLE;
    else        state <= next_state;

always @* begin
    next_state = S_IDLE;               // default: recover to a legal state
    case (state)
        S_IDLE:  if (start) next_state = S_START;
        S_START:            next_state = S_RUN;
        S_RUN:   if (done)  next_state = S_DONE;
        S_DONE:             next_state = S_IDLE;
        default:            next_state = S_IDLE;   // illegal state recovery
    endcase
end
```

For FPGA targets, one-hot is usually the best choice: the synthesizer maps each state bit to a flip-flop and the decode logic becomes a single AND. It also means the `default` branch is a real safety net — a corrupted state recovers instead of hanging.

## 18.5 FSM rules

- **Always include a `default`** in the next-state `case`: it recovers from illegal states and tells the synthesiser that unlisted states are unreachable.
- **Assign `next_state` a default at the top** (`next_state = state;`) so every path assigns it.
- **Never let the state block compute outputs**; if you need registered outputs, add a fourth block that registers the Moore outputs.
- **Never assign `state` outside the state register**.
- **Do not read `next_state` in the output logic** unless you intend Mealy behaviour.
- **Reset to a known state**, asynchronously asserted and synchronously released.
- **Draw the diagram first.** An FSM written without a diagram usually has an unreachable state or a missing transition, and neither shows up until the corner case you forgot.

## 18.6 Registered (glitch-free) outputs

```verilog "Registering Moore outputs to remove decode glitches (fsm_regout.v)"
reg [1:0] state;
reg       req_q;

always @(posedge clk)
    req_q <= (state == S_REQ);     // output is a flop, not a decode
```

A combinational decode of `state` is glitch-free only if `state` itself is a clean register output and the decode is a single level of logic. When an output drives an asynchronous interface (a clock enable, an external pin), register it. The cost is one cycle of latency; the benefit is that the output never shows a hazard.

# 19. FIFOs and Handshakes

A FIFO decouples a producer from a consumer. A synchroniser FIFO is easy; an asynchronous FIFO is the canonical clock-domain-crossing problem, and it is worth getting exactly right because the failure mode is rare, silent and data-destroying.

## 19.1 Valid/ready handshake

@@BLOCK title="Valid/ready: the transfer happens on the rising edge where both are high" spec="[source~valid + data] --> [interface wires~ready] --> [sink~accepts when ready]"

```verilog "A registered producer with a skid buffer (handshake.v)"
module axis_lite #(parameter integer W = 32) (
    input  wire         clk,
    input  wire         rst_n,
    input  wire [W-1:0] s_data,
    input  wire         s_valid,
    output wire         s_ready,
    output reg  [W-1:0] m_data,
    output reg          m_valid,
    input  wire         m_ready
);
    // Simplest correct form: producer holds data until accepted.
    assign s_ready = m_ready | ~m_valid;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            m_valid <= 1'b0;
            m_data  <= {W{1'b0}};
        end else if (s_ready) begin
            m_valid <= s_valid;
            if (s_valid) m_data <= s_data;
        end
    end
endmodule
```

The rule for valid/ready: once `valid` is asserted, it must stay asserted and the data must stay stable until `ready` is seen. Violating it causes dropped transfers that only appear under back-pressure.

## 19.2 Synchronous FIFO

```verilog "A single-clock FIFO with flags (fifo_sync.v)"
module fifo_sync #(
    parameter integer WIDTH = 8,
    parameter integer DEPTH = 16          // must be a power of two
) (
    input  wire                     clk,
    input  wire                     rst_n,
    input  wire                     wr_en,
    input  wire [WIDTH-1:0]         din,
    output wire                     full,
    input  wire                     rd_en,
    output reg  [WIDTH-1:0]         dout,
    output wire                     empty,
    output wire [$clog2(DEPTH):0]   count
);
    localparam integer AW = $clog2(DEPTH);

    reg [WIDTH-1:0] mem [0:DEPTH-1];
    reg [AW:0] wr_ptr, rd_ptr;            // one extra bit distinguishes full/empty

    assign empty = (wr_ptr == rd_ptr);
    assign full  = (wr_ptr[AW] != rd_ptr[AW]) &&
                   (wr_ptr[AW-1:0] == rd_ptr[AW-1:0]);
    assign count = wr_ptr - rd_ptr;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            wr_ptr <= {(AW+1){1'b0}};
            rd_ptr <= {(AW+1){1'b0}};
        end else begin
            if (wr_en && !full)  wr_ptr <= wr_ptr + 1'b1;
            if (rd_en && !empty) rd_ptr <= rd_ptr + 1'b1;
        end
    end

    always @(posedge clk) if (wr_en && !full) mem[wr_ptr[AW-1:0]] <= din;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)                     dout <= {WIDTH{1'b0}};
        else if (rd_en && !empty)       dout <= mem[rd_ptr[AW-1:0]];
    end
endmodule
```

The extra pointer bit is the standard trick: with AW+1 bits, "equal" means empty and "equal except the top bit" means full. `count` falls out of the pointer difference for free.

Two contracts are worth writing down before you code a FIFO, because every downstream block depends on them:

| Contract | Question to answer in the specification | Common answers |
|---|---|---|
| **Full plus simultaneous read** | A read occurs on the same edge that the FIFO is full — may the producer write on that edge? | *No write* (simplest, costs a bubble) or *write accepted*, which requires the write-enable to be `wr_en && (!full \|\| rd_en)` |
| **Read data latency** | When does `dout` become valid after `rd_en`? | Registered output: one cycle later (shown above); first-word-fall-through: same cycle |
| **Empty plus write** | May a write on an empty FIFO make data visible immediately? | Usually no — `empty` deasserts on the following edge |

A count-based FIFO is the other common implementation, and it has a sizing trap: the counter must represent every occupancy from 0 through DEPTH, so a depth-8 FIFO needs **four** bits, not three. `$clog2(DEPTH)` is enough for the *pointer*, not for the *count*; use `$clog2(DEPTH + 1)`, or simply `$clog2(DEPTH) + 1`.

```verilog "Count-based occupancy with an explicit full-plus-read policy (fifo_count.v)"
localparam integer AW = $clog2(DEPTH);          // pointer width
reg [AW:0] count;                               // occupancy: 0..DEPTH

wire full  = (count == DEPTH);
wire empty = (count == 0);
wire do_wr = wr_en && (!full || rd_en);         // full-plus-read: read frees a slot
wire do_rd = rd_en && !empty;

always @(posedge clk or negedge rst_n)
    if (!rst_n) count <= 0;
    else case ({do_wr, do_rd})
        2'b10:   count <= count + 1'b1;
        2'b01:   count <= count - 1'b1;
        default: count <= count;                // both or neither: unchanged
    endcase
```

Both pointers still advance on a simultaneous read/write; only the *count* stays put. Test the pairs (full, rd), (empty, wr) and (full, rd, wr) explicitly — they are where FIFOs lose or duplicate a word, and neither shows up in a random test until the queue happens to be at its boundary.

## 19.3 Asynchronous FIFO

An asynchronous FIFO passes data through a dual-port RAM while only the *pointers* cross the clock boundary, Graycoded and synchronised through two flops.

@@BLOCK title="Asynchronous FIFO: data never crosses; only Gray pointers do" spec="[write domain~wr_clk] --> [dual-port RAM] --> [read domain~rd_clk]"

```verilog "An asynchronous FIFO (fifo_async.v)"
module fifo_async #(
    parameter integer WIDTH = 8,
    parameter integer DEPTH = 16
) (
    input  wire                 wclk,
    input  wire                 wrst_n,
    input  wire                 wr_en,
    input  wire [WIDTH-1:0]     din,
    output wire                 full,
    input  wire                 rclk,
    input  wire                 rrst_n,
    input  wire                 rd_en,
    output wire [WIDTH-1:0]     dout,
    output wire                 empty
);
    localparam integer AW = $clog2(DEPTH);

    reg [WIDTH-1:0] mem [0:DEPTH-1];
    reg [AW:0] wr_bin, wr_gray, rd_bin, rd_gray;
    reg [AW:0] rd_gray_sync1, rd_gray_sync2;   // into the write domain
    reg [AW:0] wr_gray_sync1, wr_gray_sync2;   // into the read domain

    function [AW:0] bin2gray;
        input [AW:0] bin;
        begin
            bin2gray = bin ^ (bin >> 1);
        end
    endfunction

    // ---- write domain ------------------------------------------------
    always @(posedge wclk or negedge wrst_n)
        if (!wrst_n) begin wr_bin <= 0; wr_gray <= 0; end
        else if (wr_en && !full) begin
            wr_bin  <= wr_bin + 1'b1;
            wr_gray <= bin2gray(wr_bin + 1'b1);
        end

    always @(posedge wclk or negedge wrst_n)
        if (!wrst_n) begin rd_gray_sync1 <= 0; rd_gray_sync2 <= 0; end
        else         begin rd_gray_sync1 <= rd_gray;
                           rd_gray_sync2 <= rd_gray_sync1; end

    assign full = (wr_gray == {~rd_gray_sync2[AW:AW-1],
                                rd_gray_sync2[AW-2:0]});

    always @(posedge wclk) if (wr_en && !full) mem[wr_bin[AW-1:0]] <= din;

    // ---- read domain -------------------------------------------------
    always @(posedge rclk or negedge rrst_n)
        if (!rrst_n) begin rd_bin <= 0; rd_gray <= 0; end
        else if (rd_en && !empty) begin
            rd_bin  <= rd_bin + 1'b1;
            rd_gray <= bin2gray(rd_bin + 1'b1);
        end

    always @(posedge rclk or negedge rrst_n)
        if (!rrst_n) begin wr_gray_sync1 <= 0; wr_gray_sync2 <= 0; end
        else         begin wr_gray_sync1 <= wr_gray;
                           wr_gray_sync2 <= wr_gray_sync1; end

    assign empty = (rd_gray == wr_gray_sync2);

    assign dout = mem[rd_bin[AW-1:0]];
endmodule
```

| Element | Purpose |
|---|---|
| Gray-coded pointers | Only one bit changes per increment, so a mid-change sample is old or new, never garbage |
| Two-flop synchroniser on each pointer | Absorbs metastability before the value is used |
| `full` = Gray pointer equal except two MSBs inverted | The extra lap bit distinguishes full from empty |
| Dual-port RAM | Data passes through memory, not through the synchroniser |
| DEPTH a power of two | The pointer arithmetic and the full/empty comparison depend on it |

The design is safe but conservative: the synchronised pointer lags by two or three cycles, so the FIFO reports full slightly early and empty slightly late. Both errors are in the safe direction — depth is under-used, data is never lost.

## 19.4 Skid buffers and elastic pipelines

When a consumer stalls, a single-entry buffer ("skid buffer") can absorb one extra beat so that the producer does not have to hold its data. It is the standard building block of an AXI stream pipeline:

```verilog "A one-deep skid buffer (skid.v)"
module skid #(parameter integer W = 32) (
    input  wire         clk,
    input  wire         rst_n,
    input  wire [W-1:0] s_data,
    input  wire         s_valid,
    output wire         s_ready,
    output reg  [W-1:0] m_data,
    output reg          m_valid,
    input  wire         m_ready
);
    reg [W-1:0] buf_data;
    reg         buf_valid;

    assign s_ready = m_ready | ~buf_valid;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            m_valid   <= 1'b0;
            buf_valid <= 1'b0;
        end else begin
            if (s_valid && s_ready) begin
                if (m_valid && !m_ready) begin
                    buf_valid <= 1'b1;         // m_data not taken: store it
                    buf_data  <= m_data;
                end
                m_data  <= s_data;
                m_valid <= 1'b1;
            end else if (m_valid && m_ready) begin
                if (buf_valid) begin
                    m_data    <= buf_data;     // replay the stored beat
                    buf_valid <= 1'b0;
                end else begin
                    m_valid   <= 1'b0;
                end
            end else if (!m_valid && buf_valid) begin
                m_data    <= buf_data;
                m_valid   <= 1'b1;
                buf_valid <= 1'b0;
            end
        end
    end
endmodule
```

Skid buffers are subtle: simulate them with a random `m_ready` pattern and assert that no data word is lost or duplicated. Chapter 23 shows how to write that check.

# 20. Clocking, Resets and Clock Domain Crossing

Two clocks that are not synchronous have no fixed phase relationship. Any signal that crosses between them can be sampled while it is changing — metastability — and no amount of simulation will show it.

## 20.1 Metastability and the two-flop synchroniser

@@BLOCK title="Two-flop synchroniser: the only correct way to cross one bit" spec="[async in~source flop] --> [ff1~may go metastable] --> [ff2~settled] --> (to logic in clk_b)"

```verilog "The two-flop synchroniser (sync_2ff.v)"
module sync_2ff (
    input  wire clk_b,          // destination clock
    input  wire rst_n,
    input  wire async_in,       // from the source domain
    output wire sync_out
);
    reg meta, sync;
    always @(posedge clk_b or negedge rst_n) begin
        if (!rst_n) begin
            meta <= 1'b0;
            sync <= 1'b0;
        end else begin
            meta <= async_in;   // may be metastable: never used elsewhere
            sync <= meta;       // has a full cycle to settle
        end
    end
    assign sync_out = sync;
endmodule
```

Rules that make it work:

- **Clock the synchroniser with the destination clock**, never the source clock.
- **No combinational logic between the two flops** — the settling time is the point.
- **Never use the first flop's output** anywhere else.
- **Synchronise each bit of a bus separately only if the bits are independent.** For a multi-bit value, use Gray coding, a handshake or a FIFO.
- **Register the signal in the source domain first.** A combinational glitch will be captured as a real event.

Mean time between failures grows exponentially with settling time, which is why two flops is enough at ordinary frequencies and three are used at very high ones. Vendor attributes (`(* ASYNC_REG = "TRUE" *)`) tell the place-and-route tools to keep the flops adjacent and skip timing analysis on the first stage.

## 20.2 Crossing multi-bit data

| Data pattern | Correct technique |
|---|---|
| Single control bit | Two-flop synchroniser |
| Counter or pointer | Gray code, then synchronise each bit |
| Slow-changing config word | Handshake: source holds data, syncs a `req`, waits for `ack` |
| Streaming data | Asynchronous FIFO |
| Anything else | Do not sample it directly |

```verilog "A request/acknowledge handshake for a bus (cdc_handshake.v)"
module cdc_handshake #(parameter integer W = 16) (
    input  wire         clk_a, rst_a_n,
    input  wire [W-1:0] data_a,
    input  wire         send_a,
    output wire         busy_a,
    input  wire         clk_b, rst_b_n,
    output reg  [W-1:0] data_b,
    output reg          valid_b
);
    // source: hold data, raise req, wait for ack
    reg req_a;
    reg ack_sync1, ack_sync2;

    always @(posedge clk_a or negedge rst_a_n)
        if (!rst_a_n) begin req_a <= 1'b0; ack_sync1 <= 1'b0; ack_sync2 <= 1'b0; end
        else begin
            ack_sync1 <= ack_b;
            ack_sync2 <= ack_sync1;
            if (send_a && !busy_a) req_a <= 1'b1;
            else if (ack_sync2)    req_a <= 1'b0;
        end
    assign busy_a = req_a;

    // destination: capture data when req arrives, then acknowledge
    reg req_sync1, req_sync2, ack_b;
    always @(posedge clk_b or negedge rst_b_n)
        if (!rst_b_n) begin
            req_sync1 <= 1'b0; req_sync2 <= 1'b0;
            ack_b <= 1'b0; valid_b <= 1'b0;
        end else begin
            req_sync1 <= req_a;
            req_sync2 <= req_sync1;
            valid_b   <= req_sync2 & ~ack_b;
            if (req_sync2 & ~ack_b) begin
                data_b <= data_a;      // safe: data has been stable since send
                ack_b  <= 1'b1;
            end else if (!req_sync2) begin
                ack_b  <= 1'b0;
            end
        end
endmodule
```

The handshake is safe because the data does not cross the boundary until it has been stable for at least one source cycle, and the destination only samples it after seeing a synchronised request. It costs latency and a round trip, which is why streaming paths use a FIFO instead.

## 20.3 Reset synchronisation

@@BLOCK title="Reset: assert asynchronously, release synchronously" spec="[async rst_n~raw pin] --> [ff1~cleared async] --> [ff2~released on 2nd edge] --> (rst_sync_n to domain)"

```verilog "A reset synchroniser per clock domain (reset_sync.v)"
module reset_sync (
    input  wire clk,
    input  wire arst_n,        // asynchronous, active low
    output wire srst_n         // synchronous release, active low
);
    reg rst_meta, rst_sync;
    always @(posedge clk or negedge arst_n) begin
        if (!arst_n) begin
            rst_meta <= 1'b0;
            rst_sync <= 1'b0;
        end else begin
            rst_meta <= 1'b1;
            rst_sync <= rst_meta;
        end
    end
    assign srst_n = rst_sync;
endmodule
```

Every clock domain gets its own reset synchroniser, driven from the same asynchronous source. Assertion is immediate (no clock needed), de-assertion is aligned to the clock, so all flops leave reset on the same edge. Without this, some flops can leave reset one cycle earlier than others, and a state machine can start in an impossible state.

## 20.4 Clocks: what to do and what not to do

| Practice | Verdict |
|---|---|
| One clock per domain, distributed through the clock network | Correct |
| Clock enable from a counter tick | Correct, and preferred for divided rates |
| Divided clock driving flops | Avoid: unconstrainable, skewed |
| Gated clock (`clk & en`) | Avoid in logic; use a clock-enable or a proper ICG cell |
| Ripple clock from a flop output | Never |
| Combinational clock (`assign clk2 = a ^ b`) | Never |
| Clock multiplexer for test modes | Only with a glitch-free clock mux cell |

```verilog "Clock enable instead of a divided clock (clk_en.v)"
// Good: same clock, gated data path
always @(posedge clk) if (tick) reg_slow <= d;

// Bad: a new clock domain nobody constrained
// always @(posedge clk) clk_slow <= ~clk_slow;
// always @(posedge clk_slow) reg_slow <= d;
```

## 20.5 CDC checklist

- Draw the clock-domain map before writing code; every crossing is a named, reviewed structure.
- Every single-bit crossing has a two-flop synchroniser, in the destination domain, with no logic between the flops.
- Every multi-bit crossing uses Gray code, a handshake or a FIFO — never per-bit synchronisers on a binary bus.
- Every domain has a reset synchroniser; resets are asserted asynchronously and released synchronously.
- Run a CDC checker (the tools have one) and treat every unconstrained crossing as a bug, even if the design "works".
- Constrain the crossings: `set_false_path` or `set_max_delay -datapath_only` on the synchroniser inputs, and `ASYNC_REG` attributes on the flops.

# 21. Tri-State Buses and I/O Modeling

Tri-state logic exists only at the boundary of a chip. Inside an FPGA or an ASIC, internal tri-state buses are discouraged (FPGAs have no internal tri-state; the tools convert them to muxes), but at the pads they are unavoidable.

## 21.1 `inout` ports and `z`

```verilog "A bidirectional pad (bidir_pad.v)"
module bidir_pad (
    input  wire       clk,
    input  wire       oe,          // output enable
    input  wire       d_out,
    output wire       d_in,
    inout  wire       pad
);
    assign pad = oe ? d_out : 1'bz;   // drive or release
    assign d_in = pad;                // always a legal read
endmodule
```

When `oe` is 0 the pin floats, and some other device may drive it. Reading `pad` while your own driver is active returns your own value (contention with another driver produces `x`). That `x` is useful in simulation — it is telling you two devices are driving at once.

## 21.2 Tri-state buffers with primitives

```verilog
bufif1 b1 (pad, d_out, oe);    // drive when oe == 1
bufif0 b0 (pad, d_out, oe);    // drive when oe == 0
notif1  n1 (pad, d_out, oe);   // inverted tri-state buffer
```

Inside a chip, replace these with a mux and an enable:

```verilog "Internal bus sharing without tri-state (bus_mux.v)"
module bus_mux (
    input  wire [3:0] req,           // one-hot grant
    input  wire [7:0] d0, d1, d2, d3,
    output reg  [7:0] bus,
    output reg        bus_valid
);
    always @* begin
        bus       = 8'h00;
        bus_valid = 1'b0;
        case (req)
            4'b0001: begin bus = d0; bus_valid = 1'b1; end
            4'b0010: begin bus = d1; bus_valid = 1'b1; end
            4'b0100: begin bus = d2; bus_valid = 1'b1; end
            4'b1000: begin bus = d3; bus_valid = 1'b1; end
            default: begin bus = 8'h00; bus_valid = 1'b0; end
        endcase
    end
endmodule
```

## 21.3 Open-drain and wired logic

```verilog "An open-drain output with a pull-up (open_drain.v)"
module open_drain (
    input  wire oe_low,
    inout  wire line
);
    assign line = oe_low ? 1'b0 : 1'bz;   // never drives 1
    // an external pull-up (or pullup primitive) provides the high level
endmodule
```

Multiple open-drain outputs on one net implement a wired-AND: if any device pulls low, the line is low. I²C is the canonical example. `wand`/`wor` nets model the equivalent inside the chip, but they are simulation constructs that synthesis tools rarely support.

## 21.4 I/O registers and DDR

At high speed, the I/O register belongs inside the pad cell, not in fabric:

```verilog "I/O register placement (io_regs.v)"
module io_regs (
    input  wire clk,
    input  wire rst_n,
    input  wire d_in,          // from fabric
    output wire q_out,         // to fabric
    inout  wire pad
);
    reg d_q, q_q;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) begin d_q <= 1'b0; q_q <= 1'b0; end
        else        begin d_q <= d_in; q_q <= pad; end

    assign pad = d_q;          // simplified: no tri-state here
    assign q_out = q_q;
endmodule
```

DDR (double-data-rate) output uses both edges of the clock and is normally instantiated as a vendor primitive (`ODDR`, `ALTDDIO_OUT`) rather than written in RTL, because the required clock/data phase relationship cannot be guaranteed by generic code.

## 21.5 Rules for I/O

- Only `inout` ports and pad models use `z`; never use `z` in internal logic.
- Set the output enable explicitly and default it to "off" during reset.
- Register inputs as soon as they enter the chip (they come from an asynchronous world).
- Never let a signal driven by a pad also be driven by internal logic.
- For FPGAs, check that your tri-state code is only at the top level; internal tri-state is converted to muxes, often with a timing surprise attached.
