import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        int[] numbers = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            numbers[i] = Integer.parseInt(parts[i]);
        }
        java.util.Arrays.sort(numbers);
        int gap = numbers[numbers.length - 1] - numbers[0];
        String list = "";
        for (int number : numbers) {
            list += number + " ";
        }
        System.out.println("Sorted: " + list.trim());
        System.out.println("Gap: " + gap);
    }
}
