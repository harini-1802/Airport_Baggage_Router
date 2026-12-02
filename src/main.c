#include "airport.h"

#include <stdio.h>
#include <string.h>

static void demo(void) {
    Airport a; airport_init(&a);
    airport_add_conveyor(&a, "C1"); airport_add_conveyor(&a, "C2"); airport_add_conveyor(&a, "C3");
    conveyor_set_maintenance(&a.conveyors, "C2", true);
    conveyor_assign_flight(&a.conveyors, "C3", "FLIGHT-88");
    puts("Demo: C2 is under maintenance and C3 is assigned to FLIGHT-88.");
    puts("Incoming bags are routed to eligible C1.");
    airport_add_bag(&a, "BAG-101", "FLIGHT-12");
    airport_add_bag(&a, "BAG-102", "FLIGHT-12");
    airport_print_status(&a);
    char msg[128];
    while (airport_process_next_bag(&a, msg, sizeof(msg))) puts(msg);
    airport_clear(&a);
}

static void help(void) {
    puts("\nCommands: add <id> | maintenance <id> on/off | assign <id> <flight> | release <id>");
    puts("          bag <bag-id> <flight> | process | status | help | quit");
}

static void interactive(void) {
    Airport a; airport_init(&a);
    airport_add_conveyor(&a, "C1"); airport_add_conveyor(&a, "C2"); airport_add_conveyor(&a, "C3");
    puts("Airport luggage conveyor simulator. Three conveyors C1-C3 are ready."); help();
    char line[160], x[48], y[48], z[48], msg[128];
    while (printf("\n> "), fflush(stdout), fgets(line, sizeof(line), stdin) != NULL) {
        int n = sscanf(line, "%47s %47s %47s", x, y, z);
        if (n < 1) continue;
        if (!strcmp(x, "quit")) break;
        else if (!strcmp(x, "help")) help();
        else if (!strcmp(x, "status")) airport_print_status(&a);
        else if (!strcmp(x, "add") && n == 2) puts(airport_add_conveyor(&a, y) ? "Conveyor added." : "Could not add conveyor.");
        else if (!strcmp(x, "maintenance") && n == 3 && (!strcmp(z,"on") || !strcmp(z,"off"))) puts(conveyor_set_maintenance(&a.conveyors, y, !strcmp(z,"on")) ? "Maintenance state updated." : "Unknown conveyor.");
        else if (!strcmp(x, "assign") && n == 3) puts(conveyor_assign_flight(&a.conveyors, y, z) ? "Flight assigned." : "Could not assign flight.");
        else if (!strcmp(x, "release") && n == 2) puts(conveyor_release_flight(&a.conveyors, y) ? "Flight released." : "Unknown conveyor.");
        else if (!strcmp(x, "bag") && n == 3) puts(airport_add_bag(&a, y, z) ? "Bag queued on the least-loaded available conveyor." : "No eligible conveyor or invalid bag.");
        else if (!strcmp(x, "process")) puts(airport_process_next_bag(&a, msg, sizeof(msg)) ? msg : "No queued bag can be processed.");
        else puts("Invalid command. Type help.");
    }
    airport_clear(&a);
}

int main(int argc, char **argv) {
    if (argc > 1 && strcmp(argv[1], "--demo") == 0) demo();
    else interactive();
    return 0;
}
