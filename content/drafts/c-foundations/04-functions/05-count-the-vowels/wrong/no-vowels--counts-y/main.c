#include <stdio.h>
#include <string.h>

int vowel_score(char text[]) {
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
    char name[16] = "";
    fgets(name, sizeof name, stdin);
    name[strcspn(name, "\n")] = '\0';
    printf("Score: %d\n", vowel_score(name));
}
