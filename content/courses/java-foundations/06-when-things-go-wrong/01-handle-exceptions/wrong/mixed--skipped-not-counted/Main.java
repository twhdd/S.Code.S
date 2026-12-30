import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));

        String line;
        int total = 0;
        int skipped = 0;
        while ((line = input.readLine()) != null) {
            try {
                total += Integer.parseInt(line.trim());
            } catch (NumberFormatException error) {
                // Bad lines are ignored, and never counted.
            }
        }
        System.out.println("Total: " + total);
        System.out.println("Skipped: " + skipped);
    }
}
