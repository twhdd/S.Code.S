#include <stdio.h>

int main(void) {
    char letter = '?';
    scanf(" %c", &letter);
    switch (letter) {
        case 'S':
            printf("250\n");
            break;
        case 'M':
            printf("350\n");
            break;
        case 'L':
            printf("450\n");
            break;
        default:
            printf("no such size\n");
            break;
    }
    return 0;
}
