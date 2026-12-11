@@PART 4|Verification|Testbenches, stimulus, self-checking, waveforms and the debugging method that finds the bugs simulation hides.

# 22. Testbench Architecture

A testbench is a Verilog module that is never synthesised. It instantiates the design under test (DUT), drives its inputs, observes its outputs, and decides whether the result is correct. Because it is not hardware, it can use delays, loops, files and randomness freely — and it should, because a testbench that only proves the design does what you already expected is not worth writing.

## 22.1 The canonical structure

```verilog "A complete testbench for a 4-bit counter (tb_counter.v)"
`timescale 1ns / 1ps

module tb_counter;
    // ---- 1. signals -------------------------------------------------
    reg        clk = 1'b0;
    reg        rst_n = 1'b0;
    reg        en = 1'b0;
    wire [3:0] count;

    // ---- 2. DUT -----------------------------------------------------
    counter4 dut (
        .clk   (clk),
        .rst_n (rst_n),
        .en    (en),
        .count (count)
    );

    // ---- 3. clock ---------------------------------------------------
    always #5 clk = ~clk;               // 100 MHz

    // ---- 4. stimulus and checking -----------------------------------
    integer errors = 0;
    integer i;

    initial begin
        $dumpfile("tb_counter.vcd");
        $dumpvars(0, tb_counter);

        // reset
        rst_n = 1'b0;
        repeat (3) @(posedge clk);
        rst_n = 1'b1;

        // count up for 5 cycles
        en = 1'b1;
        for (i = 0; i < 5; i = i + 1) begin
            @(posedge clk);
            #1;                              // let the DUT settle
            if (count !== i[3:0]) begin
                $display("FAIL at %0t: expected %0d, got %0d", $time, i, count);
                errors = errors + 1;
            end
        end

        // disable: hold
        en = 1'b0;
        @(posedge clk); #1;
        if (count !== 4'd4) begin
            $display("FAIL hold: expected 4, got %0d", count);
            errors = errors + 1;
        end

        // asynchronous reset in mid-count
        rst_n = 1'b0; #2;
        if (count !== 4'd0) begin
            $display("FAIL async reset: count = %0d", count);
            errors = errors + 1;
        end
        rst_n = 1'b1;

        if (errors == 0) $display("PASS: all checks succeeded");
        else             $display("FAIL: %0d error(s)", errors);
        $finish;
    end

    // ---- 5. watchdog: never let a broken DUT hang the simulation -----
    initial begin
        #10000;
        $display("TIMEOUT");
        $fatal(1, "simulation did not finish");
    end
endmodule
```

Five parts, in this order: signals, DUT, clock, stimulus, watchdog. Every serious testbench has all five.

| Part | Purpose | Common mistake |
|---|---|---|
| Signals | Declare `reg` for driven signals, `wire` for observed | Driving a `wire`, or declaring a `reg` for an output |
| DUT | Instance with named ports | Positional ports, which silently cross when the DUT changes |
| Clock | Free-running `always #half clk = ~clk` | Deriving the clock from stimulus so it stops |
| Stimulus | Reset, then directed and/or random tests | No reset, no `$finish` |
| Watchdog | Fail loudly instead of hanging | Relying on a human to notice the hang |

## 22.2 Timing discipline: when to check

The single most common testbench bug is reading an output at the wrong moment. Three idioms make it deterministic:

```verilog "Three safe sampling idioms (sampling.v)"
// 1. Sample just after the edge: the DUT's non-blocking updates have landed.
@(posedge clk); #1;
check(count);

// 2. Drive on the falling edge, sample on the rising edge: no races at all.
always @(negedge clk) stimulus <= next_stimulus;
always @(posedge clk) check(count);

// 3. Use $strobe, which runs in the postponed region of the time step.
always @(posedge clk) $strobe("count = %0d", count);
```

Never sample in the same zero-delay region as the clock edge that changes the value: whether you see the old or the new value depends on scheduling. That is a race in the testbench, and it makes a good design look broken.

## 22.3 Instantiating the DUT

```verilog "Named port connections, parameters and taps (tb_inst.v)"
module tb_fifo;
    localparam integer W = 8;
    localparam integer D = 16;

    reg              clk, rst_n, wr_en, rd_en;
    reg  [W-1:0]     din;
    wire [W-1:0]     dout;
    wire             full, empty;
    wire [4:0]       count;

    fifo_sync #(.WIDTH(W), .DEPTH(D)) dut (
        .clk   (clk),
        .rst_n (rst_n),
        .wr_en (wr_en),
        .din   (din),
        .full  (full),
        .rd_en (rd_en),
        .dout  (dout),
        .empty (empty),
        .count (count)
    );
endmodule
```

Named connections let you add ports to the DUT without breaking the testbench, and they make the mapping obvious when a port list has twelve entries. A testbench may also reach into the DUT hierarchy (`dut.mem[3]`) for white-box checks; do it sparingly and label it.

## 22.4 Clocks, resets and multiple domains

```verilog "Two independent clocks and per-domain resets (tb_2clk.v)"
module tb_2clk;
    reg clk_a = 0, clk_b = 0;
    reg rst_a_n = 0, rst_b_n = 0;

    always #4    clk_a = ~clk_a;      // 125 MHz
    always #6.5  clk_b = ~clk_b;      // asynchronous, non-integer ratio

    initial begin
        rst_a_n = 1'b0;
        rst_b_n = 1'b0;
        #100;
        rst_a_n = 1'b1;
        #37;                           // deliberately not aligned to either edge
        rst_b_n = 1'b1;
    end
endmodule
```

Asynchronous clock ratios with non-integer periods are exactly what CDC bugs need to show up. If both clocks are derived from one source with an integer ratio, many CDC bugs never appear in simulation.

## 22.5 Testbench top level and hierarchy

Most projects have a thin top module that instantiates the DUT and one or more testbench modules, or (in SystemVerilog) a program block. In plain Verilog, the usual structure is:

```verilog
module tb_top;
    wire clk, rst_n;
    // ... shared clock/reset generation
    tb_stimulus u_stim (.clk(clk), .rst_n(rst_n));
    tb_checker  u_chk  (.clk(clk), .rst_n(rst_n));
endmodule
```

Splitting stimulus from checking keeps the checker reusable: the same checker module can be attached to RTL, to a gate-level netlist and to a model, which is how equivalence between them is demonstrated.

# 23. Stimulus, Checking and Self-Checking Testbenches

A testbench that prints values and relies on a human to read them is a demonstration, not a test. A self-checking testbench decides pass or fail by itself and says so in one line.

## 23.1 Directed stimulus

```verilog "A directed test task (tb_tasks.v)"
task automatic write_word;
    input [7:0] addr;
    input [7:0] data;
    begin
        @(negedge clk);
        addr_bus = addr;
        data_bus = data;
        wr       = 1'b1;
        @(negedge clk);
        wr       = 1'b0;
    end
endtask

task automatic read_word;
    input  [7:0] addr;
    output [7:0] data;
    begin
        @(negedge clk);
        addr_bus = addr;
        rd       = 1'b1;
        @(negedge clk);
        data     = data_bus;      // sample before releasing
        rd       = 1'b0;
    end
endtask
```

Tasks with `automatic` storage keep their locals private to each call, which matters when two stimulus threads run concurrently. Drive on the falling edge so the DUT sees stable inputs at the rising edge.

## 23.2 Self-checking with an error counter

```verilog "Self-checking arithmetic testbench (tb_alu_selfcheck.v)"
`timescale 1ns/1ps

module tb_alu_selfcheck;
    reg  [7:0] a, b;
    reg  [2:0] op;
    wire [7:0] y;
    wire       zero, carry;
    reg  [7:0] expected_y;
    reg        expected_zero;
    reg        expected_carry;

    integer errors = 0;
    integer tests  = 0;
    integer i, j;

    alu_simple dut (.a(a), .b(b), .op(op), .y(y), .zero(zero), .carry(carry));

    // reference model
    task automatic reference;
        input [7:0] ra, rb;
        input [2:0] rop;
        reg   [8:0] wide;
        begin
            wide = 9'd0;
            case (rop)
                3'd0:    begin wide = {1'b0, ra} + {1'b0, rb}; expected_y = wide[7:0]; expected_carry = wide[8]; end
                3'd1:    begin wide = {1'b0, ra} - {1'b0, rb}; expected_y = wide[7:0]; expected_carry = wide[8]; end
                3'd2:    begin expected_y = ra & rb; expected_carry = 1'b0; end
                3'd3:    begin expected_y = ra | rb; expected_carry = 1'b0; end
                3'd4:    begin expected_y = ra ^ rb; expected_carry = 1'b0; end
                default: begin expected_y = 8'h00;   expected_carry = 1'b0; end
            endcase
            expected_zero = (expected_y == 8'h00);
        end
    endtask

    initial begin
        a = 0; b = 0; op = 0;
        #1;
        for (i = 0; i < 16; i = i + 1) begin
            for (j = 0; j < 16; j = j + 1) begin
                for (op = 0; op < 5; op = op + 1) begin
                    a = i * 16 + j;
                    b = j * 16 + i;
                    #1;
                    reference(a, b, op);
                    #1;
                    tests = tests + 1;
                    if (y !== expected_y || zero !== expected_zero ||
                        carry !== expected_carry) begin
                        errors = errors + 1;
                        $display("FAIL op=%0d a=%h b=%h: y=%h (exp %h) carry=%b (exp %b)",
                                 op, a, b, y, expected_y, carry, expected_carry);
                    end
                end
            end
        end
        $display("%0d tests, %0d errors", tests, errors);
        if (errors == 0) $display("PASS"); else $display("FAIL");
        $finish;
    end
endmodule
```

The structure — DUT, reference model, comparison, counter, summary — is the skeleton of every self-checking testbench in every methodology, including UVM. Learn to write it in forty lines of Verilog before learning the frameworks.

## 23.3 Constrained-random stimulus with `$random`

```verilog "Random, reproducible stimulus (tb_random.v)"
integer seed = 32'h1234_5678;      // fixed seed: runs are reproducible

task automatic random_op;
    output [7:0] ra, rb;
    output [2:0] rop;
    begin
        ra  = $random(seed);
        rb  = $random(seed);
        rop = {$random(seed)} % 5;      // 0..4, the implemented operations
    end
endtask
```

`$random(seed)` returns a signed 32-bit value and updates the seed, so a fixed seed makes a run reproducible — essential for reproducing a failure. `$urandom` and `$urandom_range` are SystemVerilog; in plain Verilog, `{$random(seed)} % N` gives a range.

Random testing finds the corner cases that directed tests miss, but only if the checker is exhaustive. Combine: directed tests for the specification, random tests for the state space, and a coverage report (Chapter 26) to know which parts were touched.

## 23.4 Scoreboards

A scoreboard stores the expected results as transactions go in and compares them as they come out. The simplest form is a queue array:

```verilog "A simple scoreboard for a FIFO (tb_scoreboard.v)"
module tb_fifo_check;
    localparam integer DEPTH = 16;

    reg  [7:0] expected [0:DEPTH-1];
    integer    wr_idx = 0, rd_idx = 0;
    integer    errors = 0;

    // Called when a write is accepted
    task automatic note_write(input [7:0] data);
        begin
            expected[wr_idx % DEPTH] = data;
            wr_idx = wr_idx + 1;
        end
    endtask

    // Called when a read returns data
    task automatic check_read(input [7:0] actual);
        begin
            if (actual !== expected[rd_idx % DEPTH]) begin
                $display("FAIL: read %h, expected %h", actual, expected[rd_idx % DEPTH]);
                errors = errors + 1;
            end
            rd_idx = rd_idx + 1;
        end
    endtask
endmodule
```

In a real environment the scoreboard is attached to monitors watching the interfaces, so it never has to know how the DUT is implemented — only what the protocol says should happen.

## 23.5 File-driven vectors

```verilog "Vectors from a file, one test per line (tb_vectors.v)"
module tb_vectors;
    reg  [7:0] a, b;
    reg  [2:0] op;
    reg  [7:0] expected;
    wire [7:0] y;

    alu_simple dut (.a(a), .b(b), .op(op), .y(y), .zero(), .carry());

    integer fd, code, n, errors;

    initial begin
        errors = 0; n = 0;
        fd = $fopen("vectors.txt", "r");
        if (fd == 0) $fatal(1, "cannot open vectors.txt");

        while (!$feof(fd)) begin
            code = $fscanf(fd, "%h %h %h %h\n", a, b, op, expected);
            if (code == 4) begin
                #1;                       // let combinational logic settle
                n = n + 1;
                if (y !== expected) begin
                    errors = errors + 1;
                    $display("MISMATCH: a=%h b=%h op=%0d y=%h exp=%h", a, b, op, y, expected);
                end
            end
        end
        $fclose(fd);
        $display("%0d vectors, %0d errors", n, errors);
        $finish;
    end
endmodule
```

A vector file per function keeps regression data out of the source, lets the same vectors be replayed against a gate-level netlist, and makes failures reproducible by line number.

## 23.6 What to check

| Check | Example |
|---|---|
| Value | `y === expected` |
| Protocol | `valid` stayed high until `ready` |
| Timing | Output appears exactly N cycles after input |
| Invariant | `count <= DEPTH` at every edge |
| No unknown | `(^y === 1'bx)` is true when any bit is x or z |
| No lost transaction | Number written equals number read |
| Reset behaviour | Outputs are the reset value while `rst_n` is low |

The invariant and protocol checks are the ones that catch design errors; value checks only catch the cases you thought of. Write invariants as concurrent monitors so they check every cycle, not just the cycles you remembered to test.

# 24. System Tasks, File I/O and Waveforms

System tasks and functions are the simulator's standard library. All of them are simulation-only, and all of them start with `$`.

## 24.1 Display family

```verilog "The display tasks and their timing (display_tasks.v)"
initial begin
    $display("time=%0t a=%b", $time, a);   // prints immediately, with newline
    $write("no newline");                   // prints without newline
    $strobe("settled a=%b", a);             // prints in the postponed region
    $monitor("a=%b b=%b", a, b);            // prints whenever a watched value changes
end
```

| Task | When it prints | Use |
|---|---|---|
| `$display` | Immediately, in the active region | General messages |
| `$write` | Immediately, no newline | Building a line in pieces |
| `$strobe` | End of the time step, after all updates | Printing registered values |
| `$monitor` | Whenever any argument changes | Watching a small set of signals |
| `$fdisplay` | To a file | Logs |

Format specifiers:

| Spec | Meaning | Example output for `8'hA5` |
|---|---|---|
| `%b` | Binary | `10100101` |
| `%h` / `%x` | Hexadecimal | `a5` |
| `%o` | Octal | `245` |
| `%d` | Decimal | `165` |
| `%s` | String | — |
| `%c` | ASCII character | — |
| `%t` | Time, scaled | `25` |
| `%m` | Hierarchical name of the current module | `tb.dut` |
| `%e` `%f` `%g` | Real formats | `1.0e+02` |
| `%0d` etc. | Minimum width, no leading spaces | `165` |

## 24.2 Severity and termination

```verilog "Verilog-2005 severity tasks (severity.v)"
initial begin
    $info("informational message");
    $warning("unexpected state, continuing");
    $error("check failed");
    if (fatal_condition) $fatal(1, "cannot continue");
    $finish;            // end the simulation normally
    // $stop;           // break into the debugger
end
```

`$error` increments the simulator's error count without ending the run; `$fatal` ends it with a non-zero exit code, which is what a regression script needs to detect a failure. Before Verilog-2005, everyone wrote `$display("ERROR...")` and grepped the log.

## 24.3 Math and conversion functions

| Function | Purpose |
|---|---|
| `$clog2(n)` | Ceiling of log2 (Verilog-2005) |
| `$signed(x)`, `$unsigned(x)` | Change signedness without changing bits |
| `$signed`/`$unsigned` arguments are self-determined | See Chapter 6 |
| `$rtoi(x)`, `$itor(x)` | Real to integer, integer to real |
| `$realtobits(x)`, `$bitstoreal(v)` | 64-bit pattern conversions |
| `$rtoi`, `$floor` equivalents | Rounding helpers |
| `$random`, `$random(seed)` | Pseudo-random numbers |
| `$urandom`, `$urandom_range` | SystemVerilog only |
| `$time`, `$stime`, `$realtime` | Current simulation time |

## 24.4 File I/O

```verilog "Writing a results file (file_io.v)"
integer fd;
initial begin
    fd = $fopen("results.log", "w");
    if (fd == 0) begin
        $display("could not open results.log");
        $finish;
    end
    $fdisplay(fd, "test, expected, actual, status");
    $fdisplay(fd, "%0d, %h, %h, %s", 1, 8'hA5, y, (y === 8'hA5) ? "PASS" : "FAIL");
    $fclose(fd);
end
```

| Task | Purpose |
|---|---|
| `$fopen(name, mode)` | Open a file; modes `r`, `w`, `a`; returns a descriptor or 0 |
| `$fclose(fd)` | Close and flush |
| `$fdisplay`, `$fwrite`, `$fstrobe`, `$fmonitor` | File versions of the display tasks |
| `$fscanf(fd, fmt, args)` | Read formatted values; returns the count read |
| `$fgets(line, fd)` | Read a line into a string |
| `$feof(fd)` | True at end of file |
| `$readmemh`, `$readmemb` | Load a memory array from a file |
| `$writememh`, `$writememb` | Dump a memory array to a file |

`$readmemh` is the standard way to initialise a ROM, a lookup table or a program image. The file contains whitespace-separated hex values; `@addr` sets the next address.

## 24.5 Waveforms: VCD and FSDB

```verilog "Dumping a VCD file (dump.v)"
initial begin
    $dumpfile("waves.vcd");
    $dumpvars(0, tb_top);       // 0 = all levels below tb_top
    // $dumpvars(1, tb_top.dut); // 1 = only the top level of dut
    // $dumpoff; ... $dumpon;    // capture only a window of interest
end
```

| Task | Effect |
|---|---|
| `$dumpfile("f.vcd")` | Set the dump file name; call before `$dumpvars` |
| `$dumpvars(levels, scope)` | Start dumping; `0` means all levels |
| `$dumpoff` / `$dumpon` | Pause / resume |
| `$dumpall` | Write all current values |
| `$dumplimit(bytes)` | Cap the file size |

VCD is text and universally supported; commercial tools also offer compressed binary formats (FSDB, WLF, SHM) that are far smaller and faster for large designs. Whatever the format, the rule is the same: dump a *scope* — the DUT and the testbench, not the entire simulator hierarchy.

> **Tip —** A VCD for a one-second simulation of a moderate design can be gigabytes. Dump only the window and the hierarchy you are debugging, or use the simulator's "dump on failure" feature.

## 24.6 Command-line arguments and plusargs

```verilog "Reading plusargs (plusargs.v)"
initial begin : args
    if ($test$plusargs("VERBOSE"))
        $display("verbose mode");

    if ($value$plusargs("SEED=%d", seed))
        $display("using seed %0d", seed);
    else
        seed = 32'hDEAD_BEEF;
end
```

`$test$plusargs` tests for a flag, `$value$plusargs` parses a value. They let one compiled testbench support `+SEED=7 +VERBOSE +NUM_TESTS=1000` without recompilation — the standard way regression harnesses parameterise a test.

# 25. Debugging: X-Propagation, Races and Simulation/Synthesis Mismatch

Most Verilog bugs fall into a small number of families. Knowing the family tells you where to look, which is most of the work.

## 25.1 The `x` is a clue, not a nuisance

`x` means "uninitialised", "contention" or "unknown". Each has a different cause and a different fix.

| Symptom | Likely cause | Fix |
|---|---|---|
| Everything is `x` at time 0 | No reset, or reset never asserted | Add reset; check the polarity and the sensitivity list |
| One signal is `x` from the start | Never assigned on some path | Complete the assignment; find the latch |
| `x` appears later, at a specific cycle | Reading an uninitialised memory or an out-of-range bit | Initialise the memory; check indices |
| `x` on a bus | Multiple drivers, or a tri-state with no active driver | Find both drivers; add a default |
| `x` on a control signal that then "works" | `casex` matching anything, or `if (x)` being false | Replace `casex`, check for `===` |

`if (sig)` is false when `sig` is `x`, and `if (!sig)` is also false. A design can therefore appear to do nothing rather than fail. Use an explicit `=== 1'bx` check (or a reduction like `^sig === 1'bx`) in a monitor to catch it early; `$isunknown` is SystemVerilog.

```verilog "An x-check monitor (xcheck.v)"
always @(posedge clk) begin
    if (^{state, next_state, datapath_q} !== 1'bx)
        ;
    else begin
        $display("X detected at %0t: state=%b next=%b q=%b",
                 $time, state, next_state, datapath_q);
        $fatal(1, "unknown value on a checked signal");
    end
end
```

## 25.2 The five classic design bugs

**1. Inferred latch.** A combinational block does not assign its output on every path. The tool warns; the design "works" until a mode you did not simulate. Fix: default assignment, `else` on every `if`, `default` on every `case`.

**2. Blocking assignment in a clocked block.** Two flops collapse into one, or a pipeline stage disappears. Fix: `<=` in every clocked block, and split combinational computation out.

**3. Multiple drivers.** The same variable assigned in two `always` blocks, or a net driven by an `assign` and an instance. Simulation resolves to `x`; synthesis errors out. Fix: one driver per signal.

**4. Width truncation.** A counter wraps early, an address loses its top bit, a product loses its high half. Fix: size every intermediate, use `$clog2`, and enable width warnings in lint.

**5. Incomplete sensitivity list.** Combinational logic simulated with stale inputs. Fix: `always @*`.

## 25.3 Simulation/synthesis mismatch

A mismatch means the simulated behaviour and the synthesised hardware differ. The usual causes:

| Cause | Example | Fix |
|---|---|---|
| Incomplete sensitivity list | `always @(a) y = a & b;` | `always @*` |
| Latch inferred | `if (en) y = d;` | Complete the assignment |
| `initial` used for logic | `initial q = 0;` | Use reset |
| Delays in RTL | `assign #5 y = a;` | Remove; use constraints |
| `casex` on a signal with `x` | `casex (state)` | `case` or `casez` |
| Function with static locals called concurrently | Shared scratch registers | `automatic` |
| Non-blocking in a combinational block | Stale intermediates | Blocking in `always @*` |
| Reading a signal before it is assigned in the block | Latch or simulation order dependency | Default assignment |

A useful habit: after synthesis, read the log for **inferred latches**, **inferred memories**, **retiming** and **multiple driver** messages. These are the synthesiser telling you what it actually built, which is often not what you intended.

## 25.4 Race conditions

```verilog "Two blocks, one variable: a race (race3.v)"
always @(posedge clk) a <= b;      // NBA
always @(posedge clk) c = a;       // blocking read of a
// Does c get the old or the new a? Undefined: it depends on block order.
```

Races are found by inspection, not by simulation: if two blocks touch the same variable, and at least one writes it, you have a race. The cure is structural — one writer per variable, non-blocking in clocked blocks.

Zero-delay combinational loops are the other kind of race: `assign a = ~a;` or two `always @*` blocks that depend on each other. The simulator iterates until its delta-cycle limit and then reports "no convergence" or oscillates. Find the loop by asking, for each combinational block, which signals it reads that it also (directly or indirectly) drives.

## 25.5 A debugging method

1. **Reproduce deterministically.** Fix the seed, cut the test down, and make it fail every time.
2. **Find the first bad cycle**, not the last. Use `$monitor` on the few signals involved, or a VCD window around the failure.
3. **Classify the symptom**: `x`, wrong value, wrong timing, no response. Each points at a different family above.
4. **Check the inputs at that cycle.** A surprising number of "design bugs" are testbench bugs: wrong reset polarity, a signal driven at the same edge it is sampled, a missing `#1`.
5. **Bisect the hierarchy.** Replace a submodule with a behavioural model that is known-correct; if the bug disappears, it was in the submodule.
6. **Write the check before the fix.** Add an assertion or a testbench check that fails now and passes after. Otherwise the bug will come back.
7. **Look at the synthesis log** if simulation passes but hardware fails.
8. **Re-read the code out loud.** Explaining a block to someone else — or to a rubber duck — finds a remarkable fraction of bugs.

## 25.6 Lint: the tool that reads your code for you

Lint tools (and the `-Wall`-style options of simulators) catch the mechanical mistakes:

| Warning | Meaning |
|---|---|
| Width mismatch in assignment | Truncation or extension is happening silently |
| Inferred latch | A combinational block is incomplete |
| Multiple drivers | Two sources on one signal |
| Unused signal / port | Dead code, often a typo |
| Incomplete sensitivity list | Simulation may disagree with synthesis |
| Case without default | Possible latch, or intentional don't-care |
| Blocking assignment in a clocked block | Style violation with a real failure mode |
| Constant condition | `if (1'b1)` — usually a bug |
| Port width mismatch at instantiation | Silent truncation at the boundary |

Treat lint warnings as errors in CI. A codebase with zero warnings is a codebase where a new warning is visible.

# 26. Verification Beyond Directed Tests

Directed tests prove the design does what you thought of. They cannot prove it does nothing else. Three techniques extend coverage: assertions, functional coverage and formal verification — all of which live properly in SystemVerilog, and all of which you can approximate in Verilog.

## 26.1 Assertions in plain Verilog

Verilog has no assertion language, but a concurrent monitor module gives the same protection for simple properties:

```verilog "Protocol assertions as a monitor module (monitor_handshake.v)"
module monitor_handshake (
    input wire clk,
    input wire rst_n,
    input wire valid,
    input wire ready,
    input wire [7:0] data
);
    reg       valid_d;
    reg [7:0] data_d;

    always @(posedge clk or negedge rst_n)
        if (!rst_n) begin valid_d <= 1'b0; data_d <= 8'h00; end
        else        begin valid_d <= valid; data_d <= data; end

    // Property 1: once valid is asserted it stays asserted until ready.
    always @(posedge clk)
        if (rst_n && valid_d && !ready && !valid)
            $fatal(1, "protocol: valid dropped before ready at %0t", $time);

    // Property 2: data must not change while a transfer is pending.
    always @(posedge clk)
        if (rst_n && valid_d && !ready && valid && (data !== data_d))
            $fatal(1, "protocol: data changed while stalled at %0t", $time);

    // Property 3: no unknown values on the interface.
    always @(posedge clk)
        if (rst_n && (^{valid, ready, data} === 1'bx))
            $fatal(1, "protocol: x on interface at %0t", $time);
endmodule
```

Attach the monitor to every interface, in every testbench. It costs one module and catches the class of bug that no directed test will ever hit: the protocol violation that happens once in ten million cycles.

In SystemVerilog the same three properties are one line each with SVA:

```verilog "The same properties in SystemVerilog (sva_example.sv)"
// assert property (@(posedge clk) disable iff (!rst_n)
//                   valid && !ready |=> valid);
// assert property (@(posedge clk) disable iff (!rst_n)
//                   valid && !ready |=> $stable(data));
```

## 26.2 Functional coverage

Coverage answers "what did I actually test?", which is a different question from "did the tests pass?". In plain Verilog, the standard trick is to count events in a matrix and print it at the end:

```verilog "A hand-rolled coverage matrix (fragment)"
integer cov_op   [0:7];
integer cov_range[0:3];
integer i;

initial begin
    for (i = 0; i < 8; i = i + 1) cov_op[i] = 0;
    for (i = 0; i < 4; i = i + 1) cov_range[i] = 0;
end

always @(posedge clk) begin
    if (valid) cov_op[op] = cov_op[op] + 1;
    casez ({a[7], b[7]})
        2'b00:   cov_range[0] = cov_range[0] + 1;   // both small
        2'b01:   cov_range[1] = cov_range[1] + 1;
        2'b10:   cov_range[2] = cov_range[2] + 1;
        default: cov_range[3] = cov_range[3] + 1;   // both large / negative
    endcase
end

final begin
    $display("op coverage: %0d %0d %0d %0d %0d %0d %0d %0d",
             cov_op[0], cov_op[1], cov_op[2], cov_op[3],
             cov_op[4], cov_op[5], cov_op[6], cov_op[7]);
end
```

`final` is Verilog-2005: it runs once at the end of simulation, which is the right place to print a summary. A zero in the matrix is a hole in the test plan, and it is the single most valuable number a verification report contains.

## 26.3 Formal and semi-formal

Formal tools prove properties over *all* inputs and all reachable states, not just the ones a testbench produced. In Verilog-based flows this means:

- writing the properties as monitor modules or SVA,
- constraining the inputs (`assume`),
- running a property checker (JasperGold, VC Formal, SymbiYosys) on the RTL,
- either proving the property or getting a counterexample trace that can be replayed in simulation.

Even a small amount of formal — "the FSM can never reach an illegal state", "the FIFO never underflows", "the arbiter always grants exactly one requester" — catches bugs that random simulation reaches only by luck.

## 26.4 What a verification plan looks like

| Element | Question it answers |
|---|---|
| Feature list | What must be tested? |
| Test cases | Which stimulus exercises each feature? |
| Checkers | How does a failure announce itself? |
| Coverage points | Which features have actually been hit? |
| Invariants | What must be true at all times? |
| Regression | Does it still pass after every change? |

The order matters: features, then checkers, then stimulus. Writing stimulus first produces tests that pass because they check nothing.

## 26.5 The Verilog ceiling

Verilog's verification constructs stop at tasks, `$display`, forks and hand-rolled coverage. That ceiling is why SystemVerilog exists: classes for reusable testbench components, constrained randomisation, functional coverage, assertions, and interfaces to bundle signals. Chapter 32 maps the two languages; the important thing to know now is that the *methodology* — stimulus, reference model, checker, coverage — is language-independent, and learning it in Verilog makes the move to SystemVerilog a syntax exercise rather than a conceptual one.
