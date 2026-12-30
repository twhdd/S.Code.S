#include <stdio.h>

int main(void) {
    int cups = 3;
    double price = 2.5;
    char grade = 'A';
    printf("Cups: %d\n", cups);
    printf("Total: %.2f\n", price * cups);
    printf("Grade: %c\n", grade);
}
