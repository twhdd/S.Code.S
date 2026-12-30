#include <stdio.h>

void swap(int *a, int *b) {
    *a = *b;
    *b = *a;
}

int main(void) {
    int first = 0;
    int second = 0;
    scanf("%d %d", &first, &second);
    swap(&first, &second);
    printf("%d %d\n", first, second);
}
