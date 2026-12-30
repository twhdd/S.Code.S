#include <stdio.h>

int main(void) {
    int age = 0;
    int pass = 0;
    scanf("%d %d", &age, &pass);
    if (age < 5 || (age >= 65 && pass == 1)) {
        printf("Free entry\n");
    } else {
        printf("Pay entry\n");
    }
}
