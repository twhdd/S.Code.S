import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

class Battery {
    private int level;

    Battery(int start) {
        level = start;
    }

    void charge(int amount) {
        level = Math.min(100, level + amount);
    }

    void use(int amount) {
        level = Math.max(0, level - amount);
    }

    int getLevel() {
        return level;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        String[] parts = input.readLine().split(" ");

        Battery battery = new Battery(Integer.parseInt(parts[0]));
        battery.use(Integer.parseInt(parts[2]));
        battery.charge(Integer.parseInt(parts[1]));
        System.out.println("Level: " + battery.getLevel() + "%");
    }
}
