import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

interface Discount {
    int apply(int pence);
}

class MemberDiscount implements Discount {
    public int apply(int pence) {
        // Take off one tenth of the price.
        return pence;
    }
}

class NoDiscount implements Discount {
    public int apply(int pence) {
        return pence;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        // Choose the discount, then print the amount to pay.
    }
}
