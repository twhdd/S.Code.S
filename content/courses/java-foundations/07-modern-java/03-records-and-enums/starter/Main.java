import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

enum Grade {
    EASY, MEDIUM, HARD
}

record Trail(String name, int km, Grade grade) {
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        // Read each trail, print its line, then print the count of hard trails.
    }
}
