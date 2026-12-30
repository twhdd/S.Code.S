#include <stdio.h>

int biggest(int values[], int count) {
    return values[0];
}

int main(void) {
    int count = 0;
    scanf("%d", &count);
    int numbers[5] = {0};
    for (int i = 0; i < count; i++) {
        scanf("%d", &numbers[i]);
    }
    printf("%d\n", biggest(numbers, count));
}
