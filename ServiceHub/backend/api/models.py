from django.db.models import Model, CharField, EmailField, IntegerField, DecimalField, TextField, DateField, DateTimeField, ForeignKey, ManyToManyField, JSONField, CASCADE, SET_NULL, BooleanField
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    email = EmailField(unique=True)
    firstName = CharField(max_length=100)
    lastName = CharField(max_length=100)
    role = CharField(max_length=20, choices=[
        ('customer', 'Customer'),
        ('host', 'Host'),
        ('mechanic', 'Mechanic')
    ], default='customer')
    avatar = CharField(max_length=500, blank=True, null=True)
    businessName = CharField(max_length=200, blank=True, null=True)
    taxId = CharField(max_length=50, blank=True, null=True)
    joinedDate = DateField(auto_now_add=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'firstName', 'lastName']
    
    def __str__(self):
        return self.email

class Property(Model):
    title = CharField(max_length=200)
    description = TextField()
    location = CharField(max_length=200)
    pricePerNight = DecimalField(max_digits=10, decimal_places=2)
    images = JSONField(default=list)
    bedrooms = IntegerField(default=1)
    bathrooms = IntegerField(default=1)
    maxGuests = IntegerField(default=2)
    amenities = JSONField(default=list)
    host = ForeignKey(User, on_delete=CASCADE, related_name='properties')
    createdAt = DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.title

class Car(Model):
    brand = CharField(max_length=100)
    model = CharField(max_length=100)
    year = IntegerField()
    type = CharField(max_length=50, choices=[
        ('sedan', 'Sedan'),
        ('suv', 'SUV'),
        ('luxury', 'Luxury'),
        ('electric', 'Electric')
    ])
    pricePerDay = DecimalField(max_digits=10, decimal_places=2)
    image = CharField(max_length=500)
    seats = IntegerField(default=5)
    transmission = CharField(max_length=20, choices=[
        ('automatic', 'Automatic'),
        ('manual', 'Manual')
    ])
    fuelType = CharField(max_length=50, default='gasoline')
    features = JSONField(default=list)
    available = BooleanField(default=True)
    description = TextField(blank=True)
    
    def __str__(self):
        return f"{self.brand} {self.model} ({self.year})"

class PropertyBooking(Model):
    user = ForeignKey(User, on_delete=CASCADE, related_name='property_bookings')
    property = ForeignKey(Property, on_delete=CASCADE, related_name='bookings')
    checkIn = DateField()
    checkOut = DateField()
    guests = IntegerField()
    totalPrice = DecimalField(max_digits=10, decimal_places=2)
    status = CharField(max_length=20, default='confirmed')
    createdAt = DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Booking {self.id} - {self.property.title}"

class CarBooking(Model):
    user = ForeignKey(User, on_delete=CASCADE, related_name='car_bookings')
    car = ForeignKey(Car, on_delete=CASCADE, related_name='bookings')
    pickupDate = DateField()
    returnDate = DateField()
    pickupLocation = CharField(max_length=200)
    returnLocation = CharField(max_length=200)
    totalPrice = DecimalField(max_digits=10, decimal_places=2)
    status = CharField(max_length=20, default='confirmed')
    createdAt = DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Booking {self.id} - {self.car}"

class Vehicle(Model):
    user = ForeignKey(User, on_delete=CASCADE, related_name='vehicles')
    make = CharField(max_length=100)
    model = CharField(max_length=100)
    year = IntegerField()
    plate = CharField(max_length=20)
    vin = CharField(max_length=50, blank=True)
    
    def __str__(self):
        return f"{self.make} {self.model} ({self.plate})"

class ServiceRecord(Model):
    vehicle = ForeignKey(Vehicle, on_delete=CASCADE, related_name='service_records')
    serviceType = CharField(max_length=100)
    date = DateField()
    mileage = IntegerField()
    cost = DecimalField(max_digits=10, decimal_places=2)
    description = TextField(blank=True)
    mechanic = CharField(max_length=200)
    
    def __str__(self):
        return f"{self.serviceType} - {self.vehicle}"

class GarageBooking(Model):
    user = ForeignKey(User, on_delete=CASCADE, related_name='garage_bookings')
    vehicle = ForeignKey(Vehicle, on_delete=CASCADE, related_name='garage_bookings')
    serviceType = CharField(max_length=100)
    scheduledDate = DateField()
    status = CharField(max_length=20, default='pending')
    notes = TextField(blank=True)
    createdAt = DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Garage Booking {self.id} - {self.serviceType}"

class Review(Model):
    property = ForeignKey(Property, on_delete=CASCADE, related_name='reviews')
    user = ForeignKey(User, on_delete=CASCADE, related_name='reviews')
    rating = IntegerField()
    comment = TextField()
    createdAt = DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Review by {self.user.email} - {self.rating} stars"

class Comment(Model):
    property = ForeignKey(Property, on_delete=CASCADE, related_name='comments')
    user = ForeignKey(User, on_delete=CASCADE, related_name='comments')
    content = TextField()
    createdAt = DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Comment by {self.user.email}"

class Like(Model):
    property = ForeignKey(Property, on_delete=CASCADE, related_name='likes')
    user = ForeignKey(User, on_delete=CASCADE, related_name='user_likes')
    createdAt = DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('property', 'user')
    
    def __str__(self):
        return f"{self.user.email} likes {self.property.title}"
