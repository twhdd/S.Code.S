import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");
        int rows = Integer.parseInt(parts[0]);
        int columns = Integer.parseInt(parts[1]);

        for (int row = 0; row < rows - 1; row++) {
            for (int column = 0; column < columns; column++) {
                if ((row + column) % 2 == 0) {
                    System.out.print("X");
                } else {
                    System.out.print(".");
                }
            }
            System.out.println();
        }
    }
}
