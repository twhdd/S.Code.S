public class Main {
    public static void main(String[] args) {
        int pupils = 47;
        int perCar = 6;

        System.out.println("Full cars: " + pupils / 6.0);
        System.out.println("Pupils left over: " + pupils % perCar);
        System.out.println("Cars needed: " + (pupils + perCar - 1) / perCar);
    }
}
