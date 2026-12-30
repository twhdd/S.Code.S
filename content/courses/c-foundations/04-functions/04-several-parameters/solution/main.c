#include <stdio.h>

int fence_length(int length, int width) {
    return 2 * (length + width);
}

int main(void) {
    int length = 0;
    int width = 0;
    scanf("%d %d", &length, &width);
    printf("%d\n", fence_length(length, width));
}
