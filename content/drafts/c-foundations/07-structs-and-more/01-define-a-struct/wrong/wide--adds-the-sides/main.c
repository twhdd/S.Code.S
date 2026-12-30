#include <stdio.h>

struct Rectangle {
    int width;
    int height;
};

int main(void) {
    struct Rectangle box;
    box.width = 0;
    box.height = 0;
    scanf("%d", &box.width);
    scanf("%d", &box.height);
    printf("%d\n", box.width + box.height);
    return 0;
}
