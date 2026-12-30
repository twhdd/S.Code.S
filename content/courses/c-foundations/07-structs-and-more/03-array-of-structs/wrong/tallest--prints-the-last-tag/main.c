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
    printf("%d\n", plants[2].tag);
    return 0;
}
