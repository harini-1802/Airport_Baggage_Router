CC ?= cc
CFLAGS ?= -std=c11 -Wall -Wextra -Wpedantic -O2
INCLUDES = -Iinclude
LIB_SOURCES = src/airport.c src/bag_queue.c src/conveyor.c

.PHONY: all demo test clean
all: airport_sim

airport_sim: $(LIB_SOURCES) src/main.c
	$(CC) $(CFLAGS) $(INCLUDES) $^ -o $@

test_airport: $(LIB_SOURCES) tests/test_airport.c
	$(CC) $(CFLAGS) $(INCLUDES) $^ -o $@

demo: airport_sim
	./airport_sim --demo

test: test_airport
	./test_airport

clean:
	rm -f airport_sim test_airport
