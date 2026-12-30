#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *values = NULL;
    int count = 0;
    int number = 0;
    while (scanf("%d", &number) == 1 && number != 0) {
        int *bigger = realloc(values, (count + 1) * sizeof(int));
        if (bigger == NULL) {
            free(values);
            printf("out of memory\n");
            return 1;
        }
        values = bigger;
        values[count] = number;
        count = count + 1;
    }
    int total = 0;
    for (int i = 0; i < count && i < 5; i++) {
        total = total + values[i];
    }
    printf("%d\n", total);
    free(values);
    return 0;
}
