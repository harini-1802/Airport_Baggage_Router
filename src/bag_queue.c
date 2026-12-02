#include "bag_queue.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void bag_queue_init(BagQueue *queue) {
    queue->front = NULL;
    queue->rear = NULL;
    queue->size = 0;
}

bool bag_queue_enqueue(BagQueue *queue, const char *bag_id) {
    BagNode *node = malloc(sizeof(*node));
    if (node == NULL || strlen(bag_id) >= sizeof(node->bag_id)) {
        free(node);
        return false;
    }
    strcpy(node->bag_id, bag_id);
    node->next = NULL;
    if (queue->rear != NULL) queue->rear->next = node;
    else queue->front = node;
    queue->rear = node;
    queue->size++;
    return true;
}

bool bag_queue_dequeue(BagQueue *queue, char *bag_id_out, size_t out_size) {
    if (queue->front == NULL) return false;
    if (bag_id_out != NULL && out_size > 0) {
        snprintf(bag_id_out, out_size, "%s", queue->front->bag_id);
    }
    BagNode *old = queue->front;
    queue->front = old->next;
    if (queue->front == NULL) queue->rear = NULL;
    free(old);
    queue->size--;
    return true;
}

bool bag_queue_peek(const BagQueue *queue, char *bag_id_out, size_t out_size) {
    if (queue->front == NULL || bag_id_out == NULL || out_size == 0) return false;
    snprintf(bag_id_out, out_size, "%s", queue->front->bag_id);
    return true;
}

void bag_queue_clear(BagQueue *queue) {
    while (bag_queue_dequeue(queue, NULL, 0)) { }
}
