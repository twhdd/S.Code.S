import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

interface Discount {
    int apply(int pence);
}

class MemberDiscount implements Discount {
    public int apply(int pence) {
        return pence - (pence + 9) / 10;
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
        int pence = Integer.parseInt(parts[0]);

        Discount discount;
        if (parts[1].equals("member")) {
            discount = new MemberDiscount();
        } else {
            discount = new NoDiscount();
        }
        System.out.println("Pay: " + discount.apply(pence));
    }
}
