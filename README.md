# Airport Luggage Conveyor DSA Project

A small C11 terminal simulator for routing checked luggage through airport conveyors. The project demonstrates an array-backed conveyor registry, linked-list FIFO queues, greedy least-load routing, and explicit unavailable states.

## Scenarios and algorithm

- A conveyor can be **available**, **under maintenance**, or **assigned to another flight**.
- A new bag is sent to the available conveyor with the fewest queued bags. Ties go to the first conveyor in registry order.
- Each conveyor has its own FIFO queue, so bags on that conveyor are processed in arrival order.
- A conveyor in maintenance or assigned to a flight is never selected for new bags or processing.
- `assign` records that a conveyor belongs to another flight. `release` makes it available again. Maintenance remains in force until explicitly switched off.

The routing scan takes O(C) time for C conveyors. Queue insertion/removal is O(1); queue storage grows with the number of bags (limited in this simulator by available memory and bag ID length).

## Repository layout

```text
airport-luggage-conveyor-dsa/
├── include/
│   ├── airport.h       Airport-level API and state
│   ├── bag_queue.h     Linked FIFO queue declarations
│   └── conveyor.h      Conveyor state and registry declarations
├── src/
│   ├── airport.c       Routing, processing, and status display
│   ├── bag_queue.c     Queue operations and memory cleanup
│   ├── conveyor.c      Conveyor registration and status changes
│   └── main.c          Demo and interactive command-line interface
├── tests/
│   └── test_airport.c  FIFO and availability scenario checks
├── Makefile
└── README.md
```

## Build and run

Requires a C11 compiler. On Linux/macOS, install `make` and GCC or Clang, then run from this folder:

```sh
make
./airport_sim --demo
./airport_sim
```

On Windows with MinGW-w64/MSYS2, run `make` and `./airport_sim.exe --demo`. With a compiler but no Make, build manually:

```sh
cc -std=c11 -Wall -Wextra -Wpedantic -Iinclude src/main.c src/airport.c src/bag_queue.c src/conveyor.c -o airport_sim
```

The no-argument run starts the interactive simulator with C1, C2, and C3. Type `help` for commands. Example:

```text
maintenance C2 on
assign C3 FLIGHT-88
bag BAG-101 FLIGHT-12
status
process
quit
```

The `bag` command accepts a flight ID as intake context, but this simplified demo does not store or use it for routing; bags go to the least-loaded available conveyor. A real airport system could route only to conveyors assigned to the matching flight.

## Implementation and testing plan

1. Define conveyor states and a fixed-capacity registry; reject duplicate IDs and capacity overflow.
2. Implement a linked-list FIFO queue with enqueue, dequeue, peek, and clear.
3. Add least-queued eligible routing and keep each conveyor's displayed queue count synchronized with its queue.
4. Add maintenance and flight assignment controls; verify unavailable conveyors cannot receive or process bags.
5. Run the demo to inspect the maintenance/assigned scenario.
6. Build and run the focused checks with `make test`. They check FIFO order, routing around both unavailable states, and recovery operations.
7. Try the interactive commands to explore ties, no-eligible-conveyor behavior, and status changes.

To compile and run tests manually, use:

```sh
cc -std=c11 -Wall -Wextra -Wpedantic -Iinclude tests/test_airport.c src/airport.c src/bag_queue.c src/conveyor.c -o test_airport
./test_airport
```

## Suggested GitHub steps

1. Create a public or private repository named `airport-luggage-conveyor-dsa`.
2. Put the contents of this folder at the repository root.
3. In a terminal in the folder, run `git init`, `git add .`, and `git commit -m "Add airport conveyor DSA simulator"`.
4. Add the GitHub repository as `origin`, then push the initial branch using GitHub's suggested commands.
5. Keep future changes small: implement one feature, run `make test`, then commit with a clear message.
