#include <stdio.h>

int main(void) {
    int largest = 0;
    scanf("%d", &largest);
    int number = 0;
    for (int turn = 0; turn < 1; turn++) {
        scanf("%d", &number);
        if (number > largest) {
            largest = number;
        }
    }
    printf("%d\n", largest);
}
