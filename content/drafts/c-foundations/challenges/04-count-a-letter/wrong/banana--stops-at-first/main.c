#include <stdio.h>

int main(void) {
    char word[16] = "";
    char letter = ' ';
    scanf("%15s %c", word, &letter);
    int count = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        if (word[i] == letter) {
            count = count + 1;
            break;
        }
    }
    printf("%d\n", count);
}
