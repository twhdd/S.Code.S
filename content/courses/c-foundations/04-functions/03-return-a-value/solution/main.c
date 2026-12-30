#include <stdio.h>

int sum_up_to(int n) {
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total = total + i;
    }
    return total;
}

int main(void) {
    int n = 0;
    scanf("%d", &n);
    printf("%d\n", sum_up_to(n));
}
