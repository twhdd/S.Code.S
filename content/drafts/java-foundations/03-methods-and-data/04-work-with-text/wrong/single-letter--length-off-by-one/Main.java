import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String word = input.readLine();
        String lower = word.toLowerCase();

        String reversed = "";
        for (int i = lower.length() - 1; i >= 0; i--) {
            reversed += lower.charAt(i);
        }

        String palindrome = "no";
        if (reversed.equals(lower)) {
            palindrome = "yes";
        }

        System.out.println("Length: " + (word.length() - 1));
        System.out.println("Shout: " + word.toUpperCase());
        System.out.println("First letter: " + word.charAt(0));
        System.out.println("Palindrome: " + palindrome);
    }
}
