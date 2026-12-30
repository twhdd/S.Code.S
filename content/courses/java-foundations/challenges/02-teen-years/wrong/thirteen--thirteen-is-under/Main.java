import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int age = Integer.parseInt(input.readLine());

        if (age <= 13) {
            System.out.println("Years until teens: " + (13 - age));
        } else if (age <= 19) {
            System.out.println("Teenager");
        } else {
            System.out.println("Past the teens");
        }
    }
}
