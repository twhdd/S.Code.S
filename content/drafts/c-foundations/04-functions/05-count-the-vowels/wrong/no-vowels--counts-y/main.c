#include <stdio.h>
#include <string.h>

int count_vowels(char text[]) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        char letter = text[i];
        if (letter == 'a' || letter == 'e' || letter == 'i' || letter == 'o' || letter == 'u' || letter == 'y' ||
            letter == 'A' || letter == 'E' || letter == 'I' || letter == 'O' || letter == 'U') {
            count = count + 1;
        }
    }
    return count;
}

int main(void) {
    char word[16] = "";
    fgets(word, sizeof word, stdin);
    word[strcspn(word, "\n")] = '\0';
    printf("%d\n", count_vowels(word));
}
