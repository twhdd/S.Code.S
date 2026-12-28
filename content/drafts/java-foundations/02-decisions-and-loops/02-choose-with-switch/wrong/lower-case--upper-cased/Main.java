import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String size = input.readLine();

        switch (size.toUpperCase()) {
            case "S":
                System.out.println("Price: 200");
                break;
            case "M":
                System.out.println("Price: 250");
                break;
            case "L":
                System.out.println("Price: 300");
                break;
            default:
                System.out.println("Unknown size");
        }
    }
}
