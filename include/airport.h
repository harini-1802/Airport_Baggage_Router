#ifndef AIRPORT_H
#define AIRPORT_H

#include "bag_queue.h"
#include "conveyor.h"

typedef struct {
    ConveyorSystem conveyors;
    BagQueue queues[MAX_CONVEYORS];
} Airport;

void airport_init(Airport *airport);
bool airport_add_conveyor(Airport *airport, const char *id);
bool airport_add_bag(Airport *airport, const char *bag_id, const char *flight);
bool airport_process_next_bag(Airport *airport, char *message, size_t message_size);
void airport_print_status(const Airport *airport);
void airport_clear(Airport *airport);

#endif
