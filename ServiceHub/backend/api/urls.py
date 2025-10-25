from django.urls import path
from . import views

urlpatterns = [
    path('auth/register/', views.register, name='register'),
    path('auth/login/', views.login, name='login'),
    
    path('properties/', views.property_list, name='property-list'),
    path('properties/<int:pk>/', views.property_detail, name='property-detail'),
    path('properties/<int:pk>/like/', views.property_like, name='property-like'),
    path('properties/<int:pk>/comments/', views.property_comments, name='property-comments'),
    path('properties/<int:pk>/reviews/', views.property_reviews, name='property-reviews'),
    
    path('cars/', views.car_list, name='car-list'),
    path('cars/<int:pk>/', views.car_detail, name='car-detail'),
    
    path('bookings/properties/', views.create_property_booking, name='create-property-booking'),
    path('bookings/cars/', views.create_car_booking, name='create-car-booking'),
    
    path('garage/vehicles/', views.garage_vehicles, name='garage-vehicles'),
    path('garage/service-records/', views.garage_service_records, name='garage-service-records'),
    path('garage/bookings/', views.create_garage_booking, name='create-garage-booking'),
]
