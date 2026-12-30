import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Battery {
    private int level;

    Battery(int start) {
        // Store the starting level here.
    }

    void charge(int amount) {
        // Add to the level, but never above 100.
    }

    void use(int amount) {
        // Take from the level, but never below 0.
    }

    int getLevel() {
        return 0;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        // Make the battery, charge it, use it, and print the level.
    }
}
