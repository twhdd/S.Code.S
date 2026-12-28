import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int low = 0;
        int total = 0;
        String line;
        int lines = 0;
        while ((line = input.readLine()) != null && lines < 2) {
            lines++;
            int quantity = Integer.parseInt(line.split(" ")[1]);
            total += quantity;
            if (quantity < 5) {
                low++;
            }
        }
        System.out.println("Low stock: " + low);
        System.out.println("Total: " + total);
    }
}
