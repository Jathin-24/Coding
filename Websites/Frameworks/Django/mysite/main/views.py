from django.shortcuts import render
from django.http import HttpResponse
from main.models import people_details
from rest_framework.decorators import api_view
from rest_framework.response import Response

# Create your views here.

def index(request):
    return HttpResponse("Hello, World!")

def v1(request):
    x="hoiiiii"
    data=[
        {
            "name":"John",
            "age":25,
            "city":"New York",
            "show":'1'
        },

        {
            "name":"Alice",
            "age":30,
            "city":"London",
            "show":'0'
        },

        {
            "name":"Bob",
            "age":28,
            "city":"Paris",
            "show":'1'
        }
    ]
    obj = people_details.objects.all().values()
    # print(obj)
    return render(request,"first.html",{'y':obj})

def v2(request):
    x='Hello Everyone!'
    return render(request,"second.html",{'x':x})

def insert(request):
    return render(request,'form.html')

def inserted(request):
    name1 = request.POST['name']
    age1 = request.POST['age']
    city1 = request.POST['city']
    show1 = request.POST['show']
    data=        {
            "name":name1,
            "age":age1,
            "city":city1,
            "show":show1
        }
    obj = people_details(
        name=name1, 
        age=age1, 
        city=city1, 
        show=show1
    )
    obj.save()
    print('Insert', name1, age1,city1, show1)
    return render(request,'second.html',{'data':data})

def update(request):
    name1 = request.POST['name']
    age1 = request.POST['age']

    people_details.objects.filter(name=name1).update(age=age1)
    print(people_details.objects.all().values())

    obj = people_details.objects.all().values()
    # print(obj)
    return render(request,"third.html",{'y':obj})


v