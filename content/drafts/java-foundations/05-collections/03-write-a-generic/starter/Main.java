import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

class Shelf<T> {
    private List<T> items = new ArrayList<>();

    void add(T item) {
        // Add the item to the list.
    }

    T get(int position) {
        return null;
    }

    int size() {
        return 0;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] words = input.readLine().split(" ");
        String[] numbers = input.readLine().split(" ");
        // Store the words and the numbers in shelves, then print the three lines.
    }
}
