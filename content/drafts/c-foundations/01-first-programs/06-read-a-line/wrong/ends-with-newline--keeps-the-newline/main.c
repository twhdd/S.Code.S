#include <stdio.h>

int main(void) {
    char name[16] = "";
    fgets(name, sizeof name, stdin);
    printf("Hello, %s!\n", name);
}
