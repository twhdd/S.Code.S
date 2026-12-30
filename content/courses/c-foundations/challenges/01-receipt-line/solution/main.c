#include <stdio.h>

int main(void) {
    char item[16] = "";
    int price = 0;
    scanf("%15s %d", item, &price);
    printf("%s: %d\n", item, price);
}
