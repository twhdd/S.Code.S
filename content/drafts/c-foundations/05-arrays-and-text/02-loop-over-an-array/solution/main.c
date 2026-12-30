#include <stdio.h>

int main(void) {
    int values[4] = {0};
    for (int i = 0; i < 4; i++) {
        scanf("%d", &values[i]);
    }
    for (int i = 3; i >= 0; i--) {
        printf("%d\n", values[i]);
    }
}
