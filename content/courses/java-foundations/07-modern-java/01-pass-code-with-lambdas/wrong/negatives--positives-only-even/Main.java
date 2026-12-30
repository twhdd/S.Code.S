import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.function.IntPredicate;

public class Main {
    static int countWhere(int[] values, IntPredicate test) {
        int count = 0;
        for (int value : values) {
            if (test.test(value)) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        int[] numbers = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            numbers[i] = Integer.parseInt(parts[i]);
        }

        System.out.println("Even: " + countWhere(numbers, n -> n % 2 == 0 && n > 0));
        System.out.println("Over ten: " + countWhere(numbers, n -> n > 10));
    }
}
