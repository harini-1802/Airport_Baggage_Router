#include "airport.h"

#include <assert.h>
#include <stdio.h>
#include <string.h>

static void test_queue_fifo(void) {
    BagQueue q; bag_queue_init(&q);
    assert(bag_queue_enqueue(&q, "A")); assert(bag_queue_enqueue(&q, "B"));
    char out[32]; assert(bag_queue_dequeue(&q, out, sizeof(out)) && strcmp(out, "A") == 0);
    assert(bag_queue_dequeue(&q, out, sizeof(out)) && strcmp(out, "B") == 0);
    assert(!bag_queue_dequeue(&q, out, sizeof(out)));
}

static void test_maintenance_and_assignment_routing(void) {
    Airport a; airport_init(&a);
    assert(airport_add_conveyor(&a, "C1")); assert(airport_add_conveyor(&a, "C2")); assert(airport_add_conveyor(&a, "C3"));
    assert(conveyor_set_maintenance(&a.conveyors, "C1", true));
    assert(conveyor_assign_flight(&a.conveyors, "C2", "F-OTHER"));
    assert(airport_add_bag(&a, "B-1", "F-MY"));
    assert(a.conveyors.items[2].queued_bags == 1);
    char msg[128]; assert(airport_process_next_bag(&a, msg, sizeof(msg)));
    assert(strstr(msg, "B-1") != NULL && strstr(msg, "C3") != NULL);
    assert(conveyor_release_flight(&a.conveyors, "C2"));
    assert(conveyor_set_maintenance(&a.conveyors, "C1", false));
    airport_clear(&a);
}

int main(void) {
    test_queue_fifo(); test_maintenance_and_assignment_routing();
    puts("All tests passed."); return 0;
}
