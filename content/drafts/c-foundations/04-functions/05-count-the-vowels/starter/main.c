#include <stdio.h>
#include <string.h>

int count_vowels(char text[]) {
    // Count the vowels in text and return the count.
    return 0;
}

int main(void) {
    char word[16] = "";
    fgets(word, sizeof word, stdin);
    word[strcspn(word, "\n")] = '\0';
    // Print the count that count_vowels returns for word.
}
