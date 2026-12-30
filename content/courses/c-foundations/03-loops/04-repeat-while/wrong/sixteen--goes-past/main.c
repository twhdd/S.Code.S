#include <stdio.h>

int main(void) {
    int limit = 0;
    scanf("%d", &limit);
    int value = 1;
    while (value <= limit) {
        value = value * 2;
    }
    printf("%d\n", value);
}
