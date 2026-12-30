#include <stdio.h>

int main(void) {
    int largest = 0;
    int number = 0;
    while (scanf("%d", &number) == 1) {
        largest = number;
    }
    printf("%d\n", largest);
}
