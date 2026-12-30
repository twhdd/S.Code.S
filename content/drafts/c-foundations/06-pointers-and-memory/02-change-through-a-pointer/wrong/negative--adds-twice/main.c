#include <stdio.h>

void add_bonus(int *score, int bonus) {
    *score = *score + bonus + bonus;
}

int main(void) {
    int score = 0;
    int bonus = 0;
    scanf("%d %d", &score, &bonus);
    add_bonus(&score, bonus);
    printf("%d\n", score);
}
