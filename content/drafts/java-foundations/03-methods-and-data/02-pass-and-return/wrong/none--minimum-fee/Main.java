import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    static int feeFor(int minutes) {
        if (minutes == 0) {
            return 100;
        }
        int hours = (minutes + 59) / 60;
        return hours * 100;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int minutes = Integer.parseInt(input.readLine());

        int fee = feeFor(minutes);
        System.out.println("Fee: " + fee);
    }
}
