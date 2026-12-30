#include <stdio.h>

struct Plant {
    int tag;
    int height;
};

int main(void) {
    struct Plant plants[3];
    for (int i = 0; i < 3; i++) {
        plants[i].tag = 0;
        plants[i].height = 0;
        scanf("%d", &plants[i].tag);
        scanf("%d", &plants[i].height);
    }
    int best = 0;
    for (int i = 1; i < 3; i++) {
        if (plants[i].height >= plants[best].height) {
            best = i;
        }
    }
    printf("%d\n", plants[best].tag);
    return 0;
}
