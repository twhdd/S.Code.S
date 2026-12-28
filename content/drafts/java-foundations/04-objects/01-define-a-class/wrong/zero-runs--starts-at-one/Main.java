import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Runner {
    String name;
    int totalKm = 1;

    void addRun(int km) {
        totalKm += km;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        Runner runner = new Runner();
        runner.name = parts[0];
        for (int i = 1; i < parts.length; i++) {
            runner.addRun(Integer.parseInt(parts[i]));
        }
        System.out.println(runner.name + " ran " + runner.totalKm + " km");
    }
}
