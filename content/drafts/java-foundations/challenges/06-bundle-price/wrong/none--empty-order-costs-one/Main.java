import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        int items = Integer.parseInt(parts[0]);
        int price = Integer.parseInt(parts[1]);

        int free = items / 3;
        System.out.println("Total: " + Math.max(1, items - free) * price);
    }
}
