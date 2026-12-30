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
    // Print the count of the item, or 0 when the shop does not have it.
}
