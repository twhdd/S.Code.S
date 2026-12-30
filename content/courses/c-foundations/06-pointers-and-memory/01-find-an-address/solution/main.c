#include <stdio.h>

int main(void) {
    int first = 0;
    int second = 0;
    scanf("%d %d", &first, &second);
    int *largest = &first;
    if (second > first) {
        largest = &second;
    }
    printf("%d\n", *largest);
}
