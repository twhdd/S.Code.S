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

class Bike extends Item {
    Bike() {
        name = "Bike";
        dailyPence = 500;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        int days = Integer.parseInt(parts[1]);

        Item hire;
        if (parts[0].equalsIgnoreCase("bike")) {
            hire = new Bike();
        } else {
            hire = new Item();
            hire.name = parts[0];
            hire.dailyPence = 300;
        }
        System.out.println(hire.name + " for " + days + " days: " + hire.cost(days));
    }
}
