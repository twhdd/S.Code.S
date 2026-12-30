#include <stdio.h>
#include <string.h>

int main(void) {
    char word[16] = "";
    fgets(word, sizeof word, stdin);
    word[strcspn(word, "\n")] = '\0';
    // Replace each small a with @, then print the word.
}
