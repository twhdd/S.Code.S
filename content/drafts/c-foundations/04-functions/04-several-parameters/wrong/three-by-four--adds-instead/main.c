#include <stdio.h>

int room_area(int width, int height) {
    return width + height;
}

int main(void) {
    int width = 0;
    int height = 0;
    scanf("%d %d", &width, &height);
    printf("%d\n", room_area(width, height));
}
