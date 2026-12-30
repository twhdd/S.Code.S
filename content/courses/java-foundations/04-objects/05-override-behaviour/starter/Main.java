import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Item {
    String name;
    int dailyPence;

    int cost(int days) {
        return dailyPence * days;
    }
}

class Canoe extends Item {
    Canoe() {
        name = "Canoe";
        dailyPence = 400;
    }

    // Override cost here: add the 1000 deposit once.
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        // Make the right kind of Item, then print the line.
    }
}
