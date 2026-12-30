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
        if (grams < 1000) {
            return "light";
        } else if (grams < 5000) {
            return "medium";
        }
        return "heavy";
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        int count = Integer.parseInt(input.readLine().trim());

        Map<String, Integer> bands = new HashMap<>();
        bands.put("light", 0);
        bands.put("medium", 0);
        bands.put("heavy", 0);
        Parcel heaviest = new Parcel("", -1);
        for (int i = 0; i < count; i++) {
            String[] parts = input.readLine().trim().split(" ");
            Parcel parcel = new Parcel(parts[0], Integer.parseInt(parts[1]));
            String band = parcel.band();
            bands.put(band, bands.get(band) + 1);
            if (band.equals("medium")) { bands.put(band, bands.get(band) + 1); }
            if (parcel.grams > heaviest.grams) {
                heaviest = parcel;
            }
        }
        System.out.println("light: " + bands.get("light"));
        System.out.println("medium: " + bands.get("medium"));
        System.out.println("heavy: " + bands.get("heavy"));
        System.out.println("Heaviest: " + heaviest.id);
    }
}
