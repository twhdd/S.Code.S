#include <stdio.h>

int biggest(int values[], int count) {
    int largest = values[0];
    for (int i = 1; i < count; i++) {
        if (values[i] > largest) {
            largest = values[i];
        }
    }
    return largest;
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
