#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int first = 0;
    int second = 0;
    scanf("%d %d", &first, &second);
    swap(&first, &second);
    printf("%d %d\n", first, second);
}
