#include <stdio.h>
void main()
{

    // This is just normal printf() function which needs stdio.h
    printf("Hello, World!\n");

    // This is also a function which prints and needs stdio.h
    puts("Hello, World! using puts() \n");

    // This syntax does not need the stdio.h
    write(1, "Hello, World!\n", 14);
}