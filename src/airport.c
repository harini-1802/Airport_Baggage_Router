#include "airport.h"

#include <stdio.h>
#include <string.h>

void airport_init(Airport *airport) {
    conveyor_system_init(&airport->conveyors);
    for (size_t i = 0; i < MAX_CONVEYORS; ++i) bag_queue_init(&airport->queues[i]);
}

bool airport_add_conveyor(Airport *airport, const char *id) {
    return conveyor_add(&airport->conveyors, id);
}

bool airport_add_bag(Airport *airport, const char *bag_id, const char *flight) {
    if (bag_id == NULL || bag_id[0] == '\0' || strlen(bag_id) >= MAX_BAG_ID_LENGTH ||
        flight == NULL || flight[0] == '\0') return false;
    int i = conveyor_find_least_loaded(&airport->conveyors);
    if (i < 0) return false;
    if (!bag_queue_enqueue(&airport->queues[i], bag_id)) return false;
    airport->conveyors.items[i].queued_bags++;
    (void)flight; /* Routing is to an eligible shared conveyor; flight is informational at intake. */
    return true;
}

bool airport_process_next_bag(Airport *airport, char *message, size_t message_size) {
    int best = -1;
    for (size_t i = 0; i < airport->conveyors.count; ++i) {
        Conveyor *c = &airport->conveyors.items[i];
        if (c->status == CONVEYOR_AVAILABLE && c->queued_bags > 0 &&
            (best < 0 || c->queued_bags > airport->conveyors.items[best].queued_bags)) best = (int)i;
    }
    if (best < 0) return false;
    char bag[MAX_BAG_ID_LENGTH];
    bag_queue_dequeue(&airport->queues[best], bag, sizeof(bag));
    airport->conveyors.items[best].queued_bags--;
    if (message != NULL && message_size > 0)
        snprintf(message, message_size, "Processed bag %s on %s", bag, airport->conveyors.items[best].id);
    return true;
}

void airport_print_status(const Airport *airport) {
    puts("\nConveyor status:");
    for (size_t i = 0; i < airport->conveyors.count; ++i) {
        const Conveyor *c = &airport->conveyors.items[i];
        printf("  %-10s %-30s queued=%zu", c->id, conveyor_status_name(c->status), c->queued_bags);
        if (c->flight[0]) printf(" flight=%s", c->flight);
        char next[MAX_BAG_ID_LENGTH];
        if (bag_queue_peek(&airport->queues[i], next, sizeof(next))) printf(" next=%s", next);
        putchar('\n');
    }
}

void airport_clear(Airport *airport) {
    for (size_t i = 0; i < MAX_CONVEYORS; ++i) bag_queue_clear(&airport->queues[i]);
}
