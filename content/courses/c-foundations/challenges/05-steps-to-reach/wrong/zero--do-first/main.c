#include <stdio.h>

int main(void) {
    int goal = 0;
    scanf("%d", &goal);
    int total = 0;
    int steps = 0;
    do {
        total = total + 3;
        steps = steps + 1;
    } while (total < goal);
    printf("%d\n", steps);
}
