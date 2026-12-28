import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        int[] scores = Arrays.stream(parts).mapToInt(Integer::parseInt).toArray();
        long passed = Arrays.stream(scores).filter(score -> score >= 50).count();
        int total = Arrays.stream(scores).sum();

        System.out.println("Passed: " + passed);
        System.out.println("Total: " + total);
        System.out.println("Average: " + (total + scores.length - 1) / scores.length);
    }
}
