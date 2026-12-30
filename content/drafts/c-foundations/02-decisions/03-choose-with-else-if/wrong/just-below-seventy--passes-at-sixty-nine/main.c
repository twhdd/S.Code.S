#include <stdio.h>

int main(void) {
    int score = 0;
    scanf("%d", &score);
    if (score >= 69) {
        printf("Pass\n");
    } else if (score >= 40) {
        printf("Retake\n");
    } else {
        printf("Fail\n");
    }
}
