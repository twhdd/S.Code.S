import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.Map;

class Parcel {
    String id;
    int grams;

    Parcel(String id, int grams) {
        this.id = id;
        this.grams = grams;
    }

    String band() {
        // Return "light", "medium" or "heavy" for this parcel's weight.
        return "light";
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int count = Integer.parseInt(input.readLine().trim());
        Map<String, Integer> bands = new HashMap<>();
        // Read each parcel, count its band, track the heaviest, then print the four lines.
    }
}
