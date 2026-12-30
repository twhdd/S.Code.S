import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int age = Integer.parseInt(input.readLine());
        int hasPass = Integer.parseInt(input.readLine());

        if (age < 5 && hasPass == 1) {
            System.out.println("Free entry");
        } else if (hasPass == 1) {
            System.out.println("Entry with pass");
        } else {
            System.out.println("Pay at the desk");
        }
    }
}
