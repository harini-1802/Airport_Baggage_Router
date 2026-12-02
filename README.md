# Airport Luggage Conveyor Simulator

A data structures and algorithms project in C that models luggage routing across airport conveyor belts. It includes a command-line simulator and a separate browser-based visual demo.

## Features

- Add conveyors and change their status.
- Mark a conveyor as available, under maintenance, or reserved for another flight.
- Route each new bag to the available conveyor with the shortest queue.
- Process bags in arrival order on each conveyor.
- Explore the system with interactive terminal commands or the visual frontend.

## Data structures and algorithm

The conveyor registry is a fixed-size array (up to 16 conveyors). Each conveyor has its own linked-list FIFO queue.

When a bag arrives, the router scans the registry, skips conveyors under maintenance or reserved for another flight, and chooses the eligible conveyor with the fewest queued bags. If queue lengths tie, it chooses the conveyor that appears first in the array.

| Operation | Data structure / approach | Time |
|---|---|---:|
| Find least-loaded available conveyor | Linear scan of conveyor array | O(C) |
| Add a bag to a conveyor | Linked-list queue, enqueue at rear | O(1) |
| Process a bag from a conveyor | Linked-list queue, dequeue at front | O(1) |
| Select a conveyor to process next | Linear scan of conveyor array | O(C) |

C is the number of conveyors.

## Build and run the C program

You need GCC or Clang with C11 support. Open this folder in VS Code and use its integrated terminal.

### Windows with GCC

~~~powershell
gcc -std=c11 -Wall -Wextra -Wpedantic -Iinclude src/main.c src/airport.c src/bag_queue.c src/conveyor.c -o airport_sim.exe
~~~

Run the interactive simulator:

~~~powershell
.\airport_sim.exe
~~~

Run the fixed C terminal demo:

~~~powershell
.\airport_sim.exe --demo
~~~

### Linux or macOS

~~~sh
gcc -std=c11 -Wall -Wextra -Wpedantic -Iinclude src/main.c src/airport.c src/bag_queue.c src/conveyor.c -o airport_sim
./airport_sim
~~~

Use ./airport_sim --demo to run the fixed C terminal demo.

## Interactive terminal commands

The C simulator starts with conveyors C1, C2, and C3. Type help to see all commands. Example:

~~~text
maintenance C2 on
assign C3 FLIGHT-88
bag BAG-101 FLIGHT-12
status
process
maintenance C2 off
release C3
quit
~~~

The bag command accepts a flight ID as intake context. This version does not use that ID to match a bag to a flight; it routes to the least-loaded available conveyor.

## Visual frontend

Open frontend/index.html with VS Code's Live Server extension. Click **Run fixed demo** to play the automatic walkthrough: five bags are routed one at a time across three belts, with queue priorities, a flight reservation and release, and FIFO processing explained on screen. Pause, resume, or replay the walkthrough.

The frontend also has manual controls for adding conveyors, changing maintenance or flight assignments, routing bags, and processing them. It is a standalone browser simulation and does not connect to the C program.

## Tests

Build and run the C checks from this folder:

~~~sh
gcc -std=c11 -Wall -Wextra -Wpedantic -Iinclude tests/test_airport.c src/airport.c src/bag_queue.c src/conveyor.c -o test_airport
./test_airport
~~~

On Windows, use -o test_airport.exe and run .\test_airport.exe.

## Project structure

~~~text
include/   Public data structures and function declarations
src/       C implementation and command-line interface
tests/     Queue and conveyor availability checks
frontend/  Standalone browser-based simulator
Makefile   Optional build shortcuts
~~~
