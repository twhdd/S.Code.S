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
        int hard = 0;
        String line;
        while ((line = input.readLine()) != null) {
            String[] parts = line.split(" ");
            Trail trail = new Trail(parts[0], Integer.parseInt(parts[1]), Grade.valueOf(parts[2]));
            String label = switch (trail.grade()) {
                case EASY -> "easy walk";
                case MEDIUM -> "steady climb";
                case HARD -> "steady climb";
            };
            if (trail.grade() == Grade.HARD) {
                hard++;
            }
            System.out.println(trail.name() + " " + trail.km() + " km: " + label);
        }
        System.out.println("Hard trails: " + hard);
    }
}
