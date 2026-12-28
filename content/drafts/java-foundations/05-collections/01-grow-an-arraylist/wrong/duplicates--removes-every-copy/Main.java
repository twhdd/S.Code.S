import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        List<String> items = new ArrayList<>();

        String line;
        while ((line = input.readLine()) != null) {
            String[] parts = line.split(" ");
            if (parts[0].equals("add")) {
                items.add(parts[1]);

            } else if (parts[0].equals("remove")) {
                while (items.contains(parts[1])) {
                    items.remove(parts[1]);
                }
            }
        }
        for (String item : items) {
            System.out.println(item);
        }
        System.out.println("Count: " + items.size());
    }
}
