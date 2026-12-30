import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Loan {
    String name;
    int daysLate;

    Loan(String name, int daysLate) {
        this.name = name;
        if (daysLate < 0) {
            this.daysLate = 0;
        } else {
            this.daysLate = daysLate;
        }
    }

    int fineInPence() {
        if (daysLate > 5) {
            return 300;
        }
        return daysLate * 50;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        Loan loan = new Loan(parts[0], Integer.parseInt(parts[1]));
        System.out.println(loan.name + ": fine " + loan.fineInPence());
    }
}
