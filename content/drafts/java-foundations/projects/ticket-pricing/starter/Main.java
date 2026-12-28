import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    static int priceFor(int age) {
        // Return the price in pence for this age.
        return 0;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int count = Integer.parseInt(input.readLine().trim());
        String[] ages = input.readLine().trim().split(" ");
        // Add up the prices, work out the discount, then print the three lines.
    }
}
