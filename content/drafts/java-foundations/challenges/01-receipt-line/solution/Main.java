import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        int price = Integer.parseInt(parts[1]);
        int quantity = Integer.parseInt(parts[2]);

        System.out.println(parts[0] + " x" + quantity + " = " + price * quantity);
    }
}
