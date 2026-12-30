#include <stdio.h>

int main(void) {
    int first = 0;
    int second = 0;
    scanf("%d %d", &first, &second);
    int *largest = &second;
    printf("%d\n", *largest);
}
