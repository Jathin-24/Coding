a = input()
b = input()
i = int(input())

l = len(b)
if (a[i:l+i] == b):
    print("True")
else:
    print("False")