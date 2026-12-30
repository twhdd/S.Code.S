#include <stdio.h>
#include <string.h>

int main(void) {
    char word[16] = "";
    fgets(word, sizeof word, stdin);
    word[strcspn(word, "\n")] = '\0';
    int length = strlen(word);
    printf("%d\n", length);
    printf("no match\n");
}
