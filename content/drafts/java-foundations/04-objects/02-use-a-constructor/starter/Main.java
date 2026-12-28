import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Loan {
    String title;
    int daysLate;

    Loan(String title, int daysLate) {
        // Store the values here, with 0 for a negative number of days.
    }

    int fineInPence() {
        return 0;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        // Make a Loan and print the fine line.
    }
}
