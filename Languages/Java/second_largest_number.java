public class second_largest_number {
     
    public static void main(String[] args) {
    //   int arr [] = {2,34,2,4,2,44};
    //   int max = 0;
    //   int secmax = 0;
    //   for (int i = 0; i < arr.length ; i++){
    //     if (max < arr[i]){
    //         secmax = max;
    //         max = arr[i];
    //     } 
    //     else{
    //         if(secmax < arr[i]){
    //             secmax = arr[i];
    //         }
    //     }
    //   }
    //   System.out.println(max + " " + secmax);

    String s = "Hello";
    s.toUpperCase();
    System.out.println(s);
    System.out.println(10 + 20 + "Hello");
    System.out.println("Hello" + 10 + 20);
    Thread t = new Thread(() -> System.out.println("Hi"));
    t.start();
    t.start();


    }
}