#include <stdio.h>

int main(void) {
    int cups[5] = {14, 9, 22, 11, 16};
    cups[2] = 20;
    printf("%d\n", cups[2]);
    printf("%d\n", cups[4]);
}
