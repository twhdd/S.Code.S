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
        return 500 * days;
    }
}

class Canoe extends Item {
    Canoe() {
        name = "Canoe";
    }

    int cost(int days) {
        return 1000 + 400 * days;
    }
}

class Helmet extends Item {
    Helmet() {
        name = "Helmet";
    }

    int cost(int days) {
        return 300 * days;
    }
}


public class Main {
    static void printHire(Item hire, int days) {
        System.out.println(hire.name + " for " + days + " days: " + hire.cost(days));
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        int days = Integer.parseInt(parts[1]);

        if (parts[0].equals("bike")) {
            printHire(new Bike(), days);
        } else if (parts[0].equals("canoe")) {
            printHire(new Canoe(), days);
        } else if (parts[0].equals("helmet")) {
            printHire(new Helmet(), days);
        } else {
            System.out.println("Unknown item");
        }
    }
}
