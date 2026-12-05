from django.urls import path

from . import views

urlpatterns = [
    path("",views.index,name ="index"),
    path("v1/",views.v1,name ="v1"),
    path("v2/",views.v2,name ="v2"),
    path('insert/',views.insert,name="insert"),
    path('inserted/',views.inserted,name="inserted"),
    path('update/',views.update,name="update"),
    
]