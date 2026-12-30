#include <stdio.h>

int main(void) {
    int count = 0;
    int total = 0;
    scanf("%d", &count);
    for (int i = 0; i < count - 1; i++) {
        int number = 0;
        scanf("%d", &number);
        if (number < 0) {
            break;
        }
        total = total + number;
    }
    printf("%d\n", total);
}
