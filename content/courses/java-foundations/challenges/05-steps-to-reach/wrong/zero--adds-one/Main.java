import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int distance = Integer.parseInt(input.readLine());

        int steps = (distance + 2) / 3 + (distance == 0 ? 1 : 0);
        System.out.println("Steps: " + steps);
    }
}
