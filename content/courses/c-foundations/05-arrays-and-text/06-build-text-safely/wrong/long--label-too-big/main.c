#include <stdio.h>

int main(void) {
    int number = 0;
    scanf("%d", &number);
    char label[16] = "";
    snprintf(label, sizeof label, "Item %d", number);
    printf("%s\n", label);
}
