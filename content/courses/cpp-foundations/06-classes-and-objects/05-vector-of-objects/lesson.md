---
slug: vector-of-objects
title: Keep many objects in a vector
minutes: 9
---
A vector can hold objects of your class. Loop over it and read each object's members.

```cpp
#include <iostream>
#include <string>
#include <vector>

class Song {
public:
    Song(std::string title, int seconds) : title(title), seconds(seconds) {}

    std::string title;
    int seconds;
};

int main() {
    std::vector<Song> songs;
    songs.push_back(Song("Rain", 190));
    songs.push_back(Song("Sand", 150));
    for (const Song& song : songs) {
        std::cout << song.title << "\n";
    }
}
```

## Your task

The input holds pairs of a name and an age, at least one pair. Store a `Pet` for each and print the name of
the oldest.
