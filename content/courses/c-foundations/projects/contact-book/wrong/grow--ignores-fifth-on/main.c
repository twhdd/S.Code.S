#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Contact {
    char name[32];
    char number[32];
};

/* The place of the first contact with this name, or -1 when there is none. */
int find_contact(struct Contact contacts[], int count, char name[]) {
    for (int i = 0; i < count; i++) {
        if (strcmp(contacts[i].name, name) == 0) {
            return i;
        }
    }
    return -1;
}

/* Removes the contact at this place and moves the ones after it up one place. */
void remove_contact(struct Contact contacts[], int count, int place) {
    for (int i = place; i < count - 1; i++) {
        contacts[i] = contacts[i + 1];
    }
}

/* Prints every contact in the order added, or "empty" when there are none. */
void list_contacts(struct Contact contacts[], int count) {
    if (count == 0) {
        printf("empty\n");
    }
    for (int i = 0; i < count; i++) {
        printf("%s %s\n", contacts[i].name, contacts[i].number);
    }
}

int main(void) {
    struct Contact *contacts = NULL;
    int count = 0;
    char command[8] = "";
    char name[32] = "";
    char number[32] = "";

    while (scanf("%7s", command) == 1 && strcmp(command, "quit") != 0) {
        if (strcmp(command, "add") == 0 && scanf("%31s %31s", name, number) == 2 && count < 4) {
            int place = find_contact(contacts, count, name);
            if (place < 0) {
                struct Contact *bigger = realloc(contacts, (count + 1) * sizeof(struct Contact));
                if (bigger == NULL) {
                    printf("Out of memory.\n");
                    break;
                }
                contacts = bigger;
                place = count;
                count = count + 1;
                snprintf(contacts[place].name, sizeof contacts[place].name, "%s", name);
            }
            snprintf(contacts[place].number, sizeof contacts[place].number, "%s", number);
        } else if (strcmp(command, "find") == 0 && scanf("%31s", name) == 1) {
            int place = find_contact(contacts, count, name);
            if (place < 0) {
                printf("not found\n");
            } else {
                printf("%s %s\n", contacts[place].name, contacts[place].number);
            }
        } else if (strcmp(command, "remove") == 0 && scanf("%31s", name) == 1) {
            int place = find_contact(contacts, count, name);
            if (place < 0) {
                printf("not found\n");
            } else {
                remove_contact(contacts, count, place);
                count = count - 1;
            }
        } else if (strcmp(command, "list") == 0) {
            list_contacts(contacts, count);
        }
    }
    free(contacts);
    return 0;
}
