# Preface

Verilog is small. That is the first surprising thing about it. The entire language — the one that designed the processors in your phone, the FPGAs in a satellite, the memory controllers behind every DDR interface — fits into a grammar you could read over a weekend. What is *not* small is the distance between knowing the syntax and knowing what the syntax builds. `reg` is not a register. A `for` loop is not a loop. An `always` block is not a function call. `<=` is not "less than or equal". Most of the difficulty of Verilog is unlearning the assumption that it behaves like software.

This note is an attempt to close that distance in one place. It is written as a reference you can read end to end and then keep open beside a compiler: every concept is introduced with its rule, the reason the rule exists, the hardware it maps to, and a worked example you can copy into a file and simulate.

The material is organised into five parts that follow the way the language is actually used:

> **Note —** Part I builds the vocabulary: modules, ports, data types, operators and the rules that decide the width and signedness of an expression. Part II explains the three modeling styles — dataflow, behavioural and structural — and the simulation semantics underneath them, including the single most consequential rule in the language: blocking versus non-blocking assignment. Part III is a catalogue of design patterns, from multiplexers to asynchronous FIFOs. Part IV covers verification, from a fifteen-line testbench to self-checking, file-driven testbenches. Part V is about practice: what synthesis actually accepts, how code becomes hardware, timing, lint and the differences between Verilog, SystemVerilog and VHDL.

## What this note covers

The scope is **IEEE Std 1364**: Verilog-1995 (the original standard), Verilog-2001 (ANSI ports, `always @*`, `generate`, signed arithmetic) and Verilog-2005 (the final 1364 revision, which added `$clog2`, `uwire` and a few small features). SystemVerilog constructs appear only where they clarify a Verilog idea, plus one chapter that maps the two languages explicitly. Verilog-AMS and Verilog-A are out of scope.

Both halves of the language are treated as first-class citizens. A design that cannot be simulated is not a design, and a testbench that cannot be trusted is worse than none, so verification gets as much space as synthesis. Where a construct is simulation-only, the note says so plainly and explains what to use instead in synthesizable code.

## How it was put together

The rules were cross-checked against the IEEE 1364 standard documents, Stuart Sutherland's Verilog-2001 reference material, Clifford Cummings' SNUG papers on non-blocking assignment, FSM coding and asynchronous FIFOs, and the published documentation of the major simulators and synthesis tools (`iverilog`, Verilator, Questa/ModelSim, Vivado, Quartus, Design Compiler). Vendor behaviour differs in places; where it does, that is called out rather than glossed over. Every code sample was written to be legal Verilog-2001 and to compile without warnings under a strict `default_nettype none` regime unless the example is specifically about dangling nets.

> **A note on authority —** This is a study and reference note, not a substitute for the LRM (*IEEE Std 1364-2005, IEEE Standard for Verilog Hardware Description Language*). When a tool disagrees with this note, the tool is right about that tool, and the LRM is right about the language. Appendix H lists the primary sources and the papers worth reading in full.

# How to Read This Note

You do not need to read this document linearly, but the parts do build on each other, and a few chapters are load-bearing for the rest. Chapter 5 (data types), Chapter 6 (expression rules) and Chapter 9 (blocking versus non-blocking) are the three that repay a second reading; nearly every "why is my design doing that" question resolves to one of them.

## Conventions used throughout

Every code block is a complete, compilable unit unless it is explicitly marked as a fragment. File names appear as captions above the code. Synthesis-oriented code is Verilog-2001 with ANSI-style ports; testbench code may use simulation-only constructs, which are marked.

| Convention | Meaning |
|---|---|
| `monospace` | A literal: keyword, operator, identifier, file name or command |
| **Bold** | A term being defined, or emphasis on a rule |
| Syntax chapter | Rule first, then rationale, then an example |
| Simulation-only | Legal Verilog, not accepted by synthesis tools |
| Body text like this | Explanation, trade-offs and warnings |

> **Tip —** Type the examples. Reading Verilog creates the illusion of understanding far more readily than reading C does, because the syntax looks familiar. A design that "obviously works" on the page will often produce a latch, a 32-bit truncation or a simulation/synthesis mismatch the first time you compile it.

## The five parts

- **Part I — Foundations.** What Verilog is, how it differs from software, the standards, and then the lexical and structural layer: modules, ports, numbers, data types, operators and the width/sign rules.
- **Part II — Modeling.** The three ways to describe hardware, the simulation model that makes sense of them, control flow, tasks and functions, timing controls, and gate-level modeling.
- **Part III — Design patterns.** The blocks you will write again and again: multiplexers, adders, registers, counters, FSMs, memories, FIFOs, clock-domain crossing, tri-state I/O.
- **Part IV — Verification.** Testbench architecture, stimulus and checking, system tasks and waveforms, debugging methodology, and what lies past directed tests.
- **Part V — Practice.** The synthesizable subset, synthesis mapping, timing and constraints, coding guidelines, FPGA versus ASIC, and the bridge to SystemVerilog.

## A ten-line orientation

If you remember nothing else, remember this. Verilog describes **concurrent hardware**, not a sequence of instructions. Every `always` block, every `assign`, and every module instance runs in parallel, forever. Time advances only in simulation, and only because a testbench or a delay forces it to. State lives in registers that update on clock edges. Combinational logic has no memory and must produce an answer for every input combination. Anything that holds a value between evaluations is either a register you intended or a latch you did not.

```verilog "The smallest complete design: a 4-bit counter (counter4.v)"
module counter4 (
    input  wire       clk,
    input  wire       rst_n,     // asynchronous, active low
    input  wire       en,
    output reg  [3:0] count
);

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)      count <= 4'd0;          // async reset
        else if (en)     count <= count + 4'd1;  // count on enable
    end

endmodule
```

Five lines of behaviour: a clock, an asynchronous reset that wins over everything, an enable that gates the increment, and a register that holds its value otherwise. The `<=` is not decoration — written as `=`, this block would describe something subtly different the moment a second statement read `count`. Chapter 9 explains exactly why.

> **Rule —** One register, one always block, one clock. If two procedural blocks assign the same variable, you have written a multiple-driver race in simulation and an error in synthesis. This single rule prevents more bugs than any other in the language.

## Reference apparatus

The appendices are built to be used mid-task, not read: reserved keywords, operator precedence, a system-task reference, compiler directives, a synthesis pattern cheat sheet, a table of common errors with their fixes, a glossary, and a set of lab exercises with worked solutions. Appendix J is the working setup — the exact commands that compile, simulate, lint and synthesise the examples — and Appendix K is a 46-question self-test with short answers, for the week before an interview or an exam. Appendix H lists the primary sources and the papers worth reading in full.
