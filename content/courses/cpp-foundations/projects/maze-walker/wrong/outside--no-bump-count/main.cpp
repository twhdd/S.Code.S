#include <iostream>
#include <string>
#include <vector>

bool isOpen(const std::vector<std::string>& maze, int row, int column) {
    const int rows = maze.size();
    if (row < 0 || row >= rows) {
        return false;
    }
    const int columns = maze[row].size();
    return column >= 0 && column < columns && maze[row][column] == '.';
}

int main() {
    int rows = 0;
    int columns = 0;
    std::cin >> rows >> columns;
    std::vector<std::string> maze(rows);
    for (std::string& line : maze) {
        std::cin >> line;
    }
    std::string moves;
    std::cin >> moves;

    int row = 0;
    int column = 0;
    int bumps = 0;
    for (char move : moves) {
        if (row == rows - 1 && column == columns - 1) {
            break;
        }
        int nextRow = row;
        int nextColumn = column;
        if (move == 'U') {
            --nextRow;
        } else if (move == 'D') {
            ++nextRow;
        } else if (move == 'L') {
            --nextColumn;
        } else {
            ++nextColumn;
        }
        if (isOpen(maze, nextRow, nextColumn)) {
            row = nextRow;
            column = nextColumn;
        } else {
            bumps += nextRow >= 0 && nextColumn >= 0 ? 1 : 0;
        }
    }

    std::cout << "Position: " << row << " " << column << "\n";
    std::cout << "Bumps: " << bumps << "\n";
    if (row == rows - 1 && column == columns - 1) {
        std::cout << "Escaped\n";
    } else {
        std::cout << "Still inside\n";
    }
}
