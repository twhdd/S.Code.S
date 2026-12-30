import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

abstract class Item {
    String name;

    abstract int cost(int days);
}

class Bike extends Item {
    Bike() {
        name = "Bike";
    }

    int cost(int days) {
        return 0;
    }
}

class Canoe extends Item {
    Canoe() {
        name = "Canoe";
    }

    int cost(int days) {
        return 0;
    }
}

class Helmet extends Item {
    Helmet() {
        name = "Helmet";
    }

    int cost(int days) {
        return 0;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        // Choose the item by name, then print the line.
    }
}
