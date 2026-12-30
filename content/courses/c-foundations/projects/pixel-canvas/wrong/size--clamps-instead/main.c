#include <stdio.h>
#include <string.h>

/* Fills row y of the canvas with '#'. */
void fill_row(char cells[], int width, int y) {
    for (int column = 0; column < width; column++) {
        cells[y * width + column] = '#';
    }
}

/* Prints every row of the canvas, one row per line. */
void print_canvas(char cells[], int width, int height) {
    for (int row = 0; row < height; row++) {
        for (int column = 0; column < width; column++) {
            printf("%c", cells[row * width + column]);
        }
        printf("\n");
    }
}

int main(void) {
    int width = 0;
    int height = 0;
    char cells[20 * 20];
    char command[8] = "";
    int x = 0;
    int y = 0;

    scanf("%d %d", &width, &height);
    if (width < 1) {
        width = 1;
    }
    if (width > 20) {
        width = 20;
    }
    if (height < 1) {
        height = 1;
    }
    if (height > 20) {
        height = 20;
    }
    for (int i = 0; i < width * height; i++) {
        cells[i] = '.';
    }
    while (scanf("%7s", command) == 1 && strcmp(command, "done") != 0) {
        if (strcmp(command, "set") == 0) {
            x = -1;
            y = -1;
            scanf("%d %d", &x, &y);
            if (x >= 0 && x < width && y >= 0 && y < height) {
                cells[y * width + x] = '#';
            }
        } else if (strcmp(command, "line") == 0) {
            y = -1;
            scanf("%d", &y);
            if (y >= 0 && y < height) {
                fill_row(cells, width, y);
            }
        }
    }
    print_canvas(cells, width, height);
    return 0;
}
