#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int count = 0;
    scanf("%d", &count);
    if (count == 0) {
        printf("0\n");
        return 0;
    }
    int *values = malloc(count * sizeof(int));
    if (values == NULL) {
        printf("out of memory\n");
        return 1;
    }
    for (int i = 0; i < count; i++) {
        // A failed read leaves the place unchanged, so start it at 0.
        values[i] = 0;
        scanf("%d", &values[i]);
    }
    int total = 0;
    for (int i = 0; i < count; i++) {
        total = total + values[i];
    }
    printf("%d\n", total);
    free(values);
    return 0;
}
