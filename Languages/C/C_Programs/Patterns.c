#include <stdio.h>

void main()
{
    int n = 5;
    int k = 1;
    int a = 65;
    int flag = 1;

    for (int i = 1; i <= n; i++)
    {
        for (int j = 1; j <= i; j++)
        {
            if (flag % 2 == 0)
            {

                printf("%c      ", a++);
                flag++;
            }
            else
            {
                printf("%d      ", k++);
                flag++;
            }
        }
        printf("\n");
    }
}