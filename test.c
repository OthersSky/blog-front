#include <stdio.h>
int max(int a, int b)
{
    int max;
    if (a > b)
        max = a;
    else
        max = b;
    
    return max;
}
int main()
{
    int x = 2, y = 3;
    int c;
    c = max(x, y);
    printf("The maximum=%d\n", c);
    return 0;
}