#include <stdio.h>

int main(void) {
    int degrees = 0;
    scanf("%d", &degrees);
    if (degrees < 10) {
        printf("mild\n");
    } else if (degrees < 25) {
        printf("mild\n");
    } else {
        printf("hot\n");
    }
}
