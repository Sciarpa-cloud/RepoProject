from rest_framework.serializers import ModelSerializer, SerializerMethodField, CharField, EmailField
from django.contrib.auth.hashers import make_password
from .models import User, Property, Car, PropertyBooking, CarBooking, Vehicle, ServiceRecord, GarageBooking, Review, Comment, Like

class UserSerializer(ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'firstName', 'lastName', 'role', 'avatar', 'joinedDate']

class RegisterSerializer(ModelSerializer):
    class Meta:
        model = User
        fields = ['email', 'password', 'firstName', 'lastName', 'role', 'businessName', 'taxId']
        extra_kwargs = {
            'password': {'write_only': True},
            'businessName': {'required': False},
            'taxId': {'required': False}
        }
    
    def create(self, validated_data):
        validated_data['username'] = validated_data['email']
        validated_data['password'] = make_password(validated_data['password'])
        return User.objects.create(**validated_data)

class HostSerializer(ModelSerializer):
    name = SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'name', 'avatar', 'email', 'joinedDate']
    
    def get_name(self, obj):
        return f"{obj.firstName} {obj.lastName}"

class PropertySerializer(ModelSerializer):
    host = HostSerializer(read_only=True)
    rating = SerializerMethodField()
    reviewCount = SerializerMethodField()
    isLiked = SerializerMethodField()
    likeCount = SerializerMethodField()
    
    class Meta:
        model = Property
        fields = ['id', 'title', 'description', 'location', 'pricePerNight', 'images', 
                  'bedrooms', 'bathrooms', 'maxGuests', 'amenities', 'host', 'rating', 
                  'reviewCount', 'isLiked', 'likeCount']
    
    def get_rating(self, obj):
        reviews = obj.reviews.all()
        if reviews:
            return sum(r.rating for r in reviews) / len(reviews)
        return 0
    
    def get_reviewCount(self, obj):
        return obj.reviews.count()
    
    def get_isLiked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Like.objects.filter(property=obj, user=request.user).exists()
        return False
    
    def get_likeCount(self, obj):
        return obj.likes.count()

class CarSerializer(ModelSerializer):
    rating = SerializerMethodField()
    reviewCount = SerializerMethodField()
    
    class Meta:
        model = Car
        fields = ['id', 'brand', 'model', 'year', 'type', 'pricePerDay', 'image', 
                  'seats', 'transmission', 'fuelType', 'features', 'available', 
                  'description', 'rating', 'reviewCount']
    
    def get_rating(self, obj):
        return 4.5
    
    def get_reviewCount(self, obj):
        return 0

class PropertyBookingSerializer(ModelSerializer):
    class Meta:
        model = PropertyBooking
        fields = ['id', 'property', 'checkIn', 'checkOut', 'guests', 'totalPrice', 'status']
        read_only_fields = ['id', 'status']

class CarBookingSerializer(ModelSerializer):
    class Meta:
        model = CarBooking
        fields = ['id', 'car', 'pickupDate', 'returnDate', 'pickupLocation', 
                  'returnLocation', 'totalPrice', 'status']
        read_only_fields = ['id', 'status']

class VehicleSerializer(ModelSerializer):
    class Meta:
        model = Vehicle
        fields = ['id', 'make', 'model', 'year', 'plate', 'vin']

class ServiceRecordSerializer(ModelSerializer):
    vehicleId = SerializerMethodField()
    
    class Meta:
        model = ServiceRecord
        fields = ['id', 'vehicleId', 'serviceType', 'date', 'mileage', 'cost', 'description', 'mechanic']
    
    def get_vehicleId(self, obj):
        return obj.vehicle.id

class GarageBookingSerializer(ModelSerializer):
    vehicleId = SerializerMethodField()
    preferredDate = CharField(source='scheduledDate', required=False)
    
    class Meta:
        model = GarageBooking
        fields = ['id', 'vehicleId', 'serviceType', 'scheduledDate', 'preferredDate', 'status', 'notes']
        read_only_fields = ['id', 'status', 'scheduledDate']
    
    def get_vehicleId(self, obj):
        return obj.vehicle.id

class ReviewSerializer(ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Review
        fields = ['id', 'user', 'rating', 'comment', 'createdAt']
        read_only_fields = ['id', 'user', 'createdAt']

class CommentSerializer(ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Comment
        fields = ['id', 'user', 'content', 'createdAt']
        read_only_fields = ['id', 'user', 'createdAt']
