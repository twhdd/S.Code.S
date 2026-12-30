#include <stdio.h>

int main(void) {
    int age = 0;
    scanf("%d", &age);
    if (age >= 13 || age <= 19) {
        printf("true\n");
    } else {
        printf("false\n");
    }
}
