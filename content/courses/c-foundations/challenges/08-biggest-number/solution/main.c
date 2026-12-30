#include <stdio.h>

int main(void) {
    int largest = 0;
    int number = 0;
    if (scanf("%d", &number) == 1) {
        largest = number;
        while (scanf("%d", &number) == 1) {
            if (number > largest) {
                largest = number;
            }
        }
    }
    printf("%d\n", largest);
}
