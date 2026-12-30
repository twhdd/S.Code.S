#include <stdio.h>

struct Hero {
    int health;
};

void take_hit(struct Hero *hero, int damage) {
    hero->health = hero->health - damage;
    if (hero->health < 0) {
        hero->health = 0;
    }
}

int main(void) {
    struct Hero hero;
    int damage = 0;
    hero.health = 0;
    scanf("%d", &hero.health);
    scanf("%d", &damage);
    take_hit(&hero, damage);
    printf("%d\n", hero.health);
    return 0;
}
