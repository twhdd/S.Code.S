#include <stdio.h>

void print_stars(int count) {
    for (int i = 0; i < count; i++) {
        printf("*");
    }
    printf("\n");
}

int main(void) {
    int count = 0;
    scanf("%d", &count);
    print_stars(count);
}
