#ifndef CONVEYOR_H
#define CONVEYOR_H

#include <stdbool.h>
#include <stddef.h>

#define MAX_CONVEYORS 16
#define MAX_ID_LENGTH 24
#define MAX_FLIGHT_LENGTH 24

typedef enum {
    CONVEYOR_AVAILABLE,
    CONVEYOR_MAINTENANCE,
    CONVEYOR_ASSIGNED
} ConveyorStatus;

typedef struct {
    char id[MAX_ID_LENGTH];
    char flight[MAX_FLIGHT_LENGTH];
    ConveyorStatus status;
    size_t queued_bags;
} Conveyor;

typedef struct {
    Conveyor items[MAX_CONVEYORS];
    size_t count;
} ConveyorSystem;

void conveyor_system_init(ConveyorSystem *system);
bool conveyor_add(ConveyorSystem *system, const char *id);
bool conveyor_set_maintenance(ConveyorSystem *system, const char *id, bool on);
bool conveyor_assign_flight(ConveyorSystem *system, const char *id, const char *flight);
bool conveyor_release_flight(ConveyorSystem *system, const char *id);
int conveyor_find_least_loaded(const ConveyorSystem *system);
const char *conveyor_status_name(ConveyorStatus status);

#endif
