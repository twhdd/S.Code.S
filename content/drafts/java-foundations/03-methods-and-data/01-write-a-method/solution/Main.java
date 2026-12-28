import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    static void describe(String name, int daysSinceWater) {
        if (daysSinceWater >= 5) {
            System.out.println(name + ": water now");
        } else {
            System.out.println(name + ": days until water: " + (5 - daysSinceWater));
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        describe(parts[0], Integer.parseInt(parts[1]));
    }
}
