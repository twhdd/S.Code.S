#include <stdio.h>
#include <string.h>

struct Stock {
    char name[8];
    int count;
};

int main(void) {
    struct Stock shop[2] = {{"apple", 4}, {"kiwi", 7}};
    char item[16] = "";
    scanf("%15s", item);
    for (int i = 0; i < 2; i++) {
        if (strcmp(shop[i].name, item) == 0) {
            printf("%d\n", shop[i].count);
            return 0;
        }
    }
    printf("none\n");
}
