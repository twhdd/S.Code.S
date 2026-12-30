#include <stdio.h>

int main(void) {
    int litres = 0;
    scanf("%d", &litres);
    if (litres < 5) {
        printf("Refill the tank\n");
        printf("Check done\n");
    }
}
