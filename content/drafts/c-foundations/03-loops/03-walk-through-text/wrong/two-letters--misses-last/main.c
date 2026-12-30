#include <stdio.h>
#include <string.h>

int main(void) {
    char word[16] = "";
    fgets(word, sizeof word, stdin);
    word[strcspn(word, "\n")] = '\0';
    for (int i = 0; word[i + 1] != '\0'; i++) {
        printf("%c\n", word[i]);
    }
}
