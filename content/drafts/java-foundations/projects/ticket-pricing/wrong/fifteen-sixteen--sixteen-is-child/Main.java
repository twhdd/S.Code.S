import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    static int priceFor(int age) {
        if (age < 5) {
            return 0;
        } else if (age <= 16) {
            return 500;
        } else if (age < 65) {
            return 1000;
        }
        return 700;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int count = Integer.parseInt(input.readLine().trim());
        String[] ages = input.readLine().trim().split(" ");

        int subtotal = 0;
        for (int i = 0; i < count; i++) {
            subtotal += priceFor(Integer.parseInt(ages[i]));
        }
        int discount = 0;
        if (count >= 4) {
            discount = subtotal / 10;
        }
        System.out.println("Subtotal: " + subtotal);
        System.out.println("Discount: " + discount);
        System.out.println("Total: " + (subtotal - discount));
    }
}
