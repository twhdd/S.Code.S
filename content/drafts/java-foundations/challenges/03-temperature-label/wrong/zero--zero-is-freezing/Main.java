import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int degrees = Integer.parseInt(input.readLine());

        if (degrees <= 0) {
            System.out.println("freezing");
        } else if (degrees < 15) {
            System.out.println("cool");
        } else if (degrees < 25) {
            System.out.println("warm");
        } else {
            System.out.println("hot");
        }
    }
}
