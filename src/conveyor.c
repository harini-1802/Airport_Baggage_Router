#include "conveyor.h"

#include <stdio.h>
#include <string.h>

static int find_index(const ConveyorSystem *system, const char *id) {
    for (size_t i = 0; i < system->count; ++i)
        if (strcmp(system->items[i].id, id) == 0) return (int)i;
    return -1;
}

void conveyor_system_init(ConveyorSystem *system) { system->count = 0; }

bool conveyor_add(ConveyorSystem *system, const char *id) {
    if (system->count >= MAX_CONVEYORS || id == NULL || id[0] == '\0' ||
        strlen(id) >= MAX_ID_LENGTH || find_index(system, id) >= 0) return false;
    Conveyor *c = &system->items[system->count++];
    snprintf(c->id, sizeof(c->id), "%s", id);
    c->flight[0] = '\0'; c->status = CONVEYOR_AVAILABLE; c->queued_bags = 0;
    return true;
}

bool conveyor_set_maintenance(ConveyorSystem *system, const char *id, bool on) {
    int i = find_index(system, id);
    if (i < 0) return false;
    Conveyor *c = &system->items[i];
    if (on) c->status = CONVEYOR_MAINTENANCE;
    else if (c->status == CONVEYOR_MAINTENANCE)
        c->status = c->flight[0] ? CONVEYOR_ASSIGNED : CONVEYOR_AVAILABLE;
    return true;
}

bool conveyor_assign_flight(ConveyorSystem *system, const char *id, const char *flight) {
    int i = find_index(system, id);
    if (i < 0 || flight == NULL || flight[0] == '\0' || strlen(flight) >= MAX_FLIGHT_LENGTH) return false;
    Conveyor *c = &system->items[i];
    snprintf(c->flight, sizeof(c->flight), "%s", flight);
    if (c->status != CONVEYOR_MAINTENANCE) c->status = CONVEYOR_ASSIGNED;
    return true;
}

bool conveyor_release_flight(ConveyorSystem *system, const char *id) {
    int i = find_index(system, id);
    if (i < 0) return false;
    Conveyor *c = &system->items[i];
    c->flight[0] = '\0';
    if (c->status != CONVEYOR_MAINTENANCE) c->status = CONVEYOR_AVAILABLE;
    return true;
}

int conveyor_find_least_loaded(const ConveyorSystem *system) {
    int best = -1;
    for (size_t i = 0; i < system->count; ++i) {
        const Conveyor *c = &system->items[i];
        if (c->status != CONVEYOR_AVAILABLE) continue;
        if (best < 0 || c->queued_bags < system->items[best].queued_bags) best = (int)i;
    }
    return best;
}

const char *conveyor_status_name(ConveyorStatus status) {
    switch (status) {
        case CONVEYOR_AVAILABLE: return "available";
        case CONVEYOR_MAINTENANCE: return "maintenance";
        case CONVEYOR_ASSIGNED: return "assigned to another flight";
        default: return "unknown";
    }
}
