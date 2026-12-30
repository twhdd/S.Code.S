import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        Map<String, Integer> prices = new HashMap<>();

        String line = input.readLine();
        while (!line.equals("end")) {
            String[] parts = line.split(" ");
            prices.putIfAbsent(parts[0], Integer.parseInt(parts[1]));
            line = input.readLine();
        }

        while ((line = input.readLine()) != null) {
            if (prices.containsKey(line)) {
                System.out.println(line + ": " + prices.get(line) + "p");
            } else {
                System.out.println(line + ": not stocked");
            }
        }
    }
}
