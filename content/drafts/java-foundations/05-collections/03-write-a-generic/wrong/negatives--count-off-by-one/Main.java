import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

class Shelf<T> {
    private List<T> items = new ArrayList<>();

    void add(T item) {
        items.add(item);
    }

    T get(int position) {
        return items.get(position);
    }

    int size() {
        return items.size();
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] words = input.readLine().split(" ");
        String[] numbers = input.readLine().split(" ");

        Shelf<String> wordShelf = new Shelf<>();
        for (String word : words) {
            wordShelf.add(word);
        }
        Shelf<Integer> numberShelf = new Shelf<>();
        for (String number : numbers) {
            numberShelf.add(Integer.parseInt(number));
        }

        int total = 0;
        for (int i = 0; i < numberShelf.size(); i++) {
            total += numberShelf.get(i);
        }
        System.out.println("Words: " + (wordShelf.size() - 1));
        System.out.println("Last word: " + wordShelf.get(wordShelf.size() - 1));
        System.out.println("Total: " + total);
    }
}
