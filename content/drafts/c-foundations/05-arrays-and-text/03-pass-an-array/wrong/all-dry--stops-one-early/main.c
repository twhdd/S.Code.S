#include <stdio.h>

int dry_days(int rain[], int count) {
    int dry = 0;
    for (int i = 0; i < count - 1; i++) {
        if (rain[i] == 0) {
            dry = dry + 1;
        }
    }
    return dry;
}

int main(void) {
    int count = 0;
    scanf("%d", &count);
    int rain[5] = {0};
    for (int i = 0; i < count; i++) {
        scanf("%d", &rain[i]);
    }
    printf("%d\n", dry_days(rain, count));
}
