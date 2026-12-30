#include <stdio.h>
#include <string.h>

int vowel_score(char text[]) {
    // Count the vowels in text and return the count.
    return 0;
}

int main(void) {
    char name[16] = "";
    fgets(name, sizeof name, stdin);
    name[strcspn(name, "\n")] = '\0';
    // Print "Score: " followed by vowel_score(name).
}
