import java.io.BufferedReader;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        FileWriter writer = new FileWriter("sheet.txt");
        String line;
        while ((line = input.readLine()) != null) {
            writer.write(line.split(" ")[0] + "\n");
        }
        writer.close();

        BufferedReader reader = new BufferedReader(new FileReader("sheet.txt"));
        int count = 0;
        String saved;
        while ((saved = reader.readLine()) != null) {
            count++;
            System.out.println(count + ". " + saved);
        }
        reader.close();
        System.out.println("Total: " + count);
    }
}
