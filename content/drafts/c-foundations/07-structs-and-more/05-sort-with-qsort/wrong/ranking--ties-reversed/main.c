#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Player {
    char name[16];
    int score;
};

int by_score(const void *first, const void *second) {
    const struct Player *a = first;
    const struct Player *b = second;
    if (a->score > b->score) {
        return -1;
    }
    if (a->score < b->score) {
        return 1;
    }
    return strcmp(b->name, a->name);
}

int main(void) {
    struct Player players[3];
    for (int i = 0; i < 3; i++) {
        players[i].name[0] = '\0';
        players[i].score = 0;
        scanf("%15s", players[i].name);
        scanf("%d", &players[i].score);
    }
    qsort(players, 3, sizeof(players[0]), by_score);
    for (int i = 0; i < 3; i++) {
        printf("%s %d\n", players[i].name, players[i].score);
    }
    return 0;
}
