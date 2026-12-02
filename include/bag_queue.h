#ifndef BAG_QUEUE_H
#define BAG_QUEUE_H

#include <stdbool.h>
#include <stddef.h>

#define MAX_BAG_ID_LENGTH 32

typedef struct BagNode {
    char bag_id[MAX_BAG_ID_LENGTH];
    struct BagNode *next;
} BagNode;

typedef struct {
    BagNode *front;
    BagNode *rear;
    size_t size;
} BagQueue;

void bag_queue_init(BagQueue *queue);
bool bag_queue_enqueue(BagQueue *queue, const char *bag_id);
bool bag_queue_dequeue(BagQueue *queue, char *bag_id_out, size_t out_size);
bool bag_queue_peek(const BagQueue *queue, char *bag_id_out, size_t out_size);
void bag_queue_clear(BagQueue *queue);

#endif
