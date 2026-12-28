import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int count = Integer.parseInt(input.readLine());

        for (int lap = 1; lap <= count + 1; lap++) {
            System.out.println("Lap " + lap);
        }
        System.out.println("Done");
    }
}
