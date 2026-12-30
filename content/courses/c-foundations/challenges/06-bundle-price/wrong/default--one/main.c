#include <stdio.h>

int bundle_price(int count, int each) {
    return count * each;
}

int main(void) {
    int count = 0;
    int each = 1;
    scanf("%d %d", &count, &each);
    printf("%d\n", bundle_price(count, each));
}
