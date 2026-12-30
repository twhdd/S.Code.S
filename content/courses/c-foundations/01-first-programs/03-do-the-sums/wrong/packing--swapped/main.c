#include <stdio.h>

int main(void) {
    int bottles = 47;
    int per_box = 6;
    printf("Left over: %d\n", bottles % per_box);
    printf("Full boxes: %d\n", bottles / per_box);
}
