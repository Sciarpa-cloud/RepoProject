from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import User, Property, Car, PropertyBooking, CarBooking, Vehicle, ServiceRecord, GarageBooking, Review, Comment, Like
from .serializers import RegisterSerializer, UserSerializer, PropertySerializer, CarSerializer, PropertyBookingSerializer, CarBookingSerializer, VehicleSerializer, ServiceRecordSerializer, GarageBookingSerializer, ReviewSerializer, CommentSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'token': str(refresh.access_token),
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    return Response({'error': 'Dati non validi'}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')
    try:
        user = User.objects.get(email=email)
        if user.check_password(password):
            refresh = RefreshToken.for_user(user)
            return Response({
                'token': str(refresh.access_token),
                'user': UserSerializer(user).data
            })
    except User.DoesNotExist:
        pass
    return Response({'error': 'Credenziali non valide'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['GET'])
@permission_classes([AllowAny])
def property_list(request):
    properties = Property.objects.all()
    serializer = PropertySerializer(properties, many=True, context={'request': request})
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([AllowAny])
def property_detail(request, pk):
    try:
        property = Property.objects.get(pk=pk)
        serializer = PropertySerializer(property, context={'request': request})
        return Response(serializer.data)
    except Property.DoesNotExist:
        return Response({'error': 'Proprietà non trovata'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def property_like(request, pk):
    try:
        property = Property.objects.get(pk=pk)
        like, created = Like.objects.get_or_create(property=property, user=request.user)
        if not created:
            like.delete()
            is_liked = False
        else:
            is_liked = True
        return Response({
            'isLiked': is_liked,
            'likeCount': property.likes.count()
        })
    except Property.DoesNotExist:
        return Response({'error': 'Proprietà non trovata'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET', 'POST'])
def property_comments(request, pk):
    try:
        property = Property.objects.get(pk=pk)
        
        if request.method == 'GET':
            comments = property.comments.all().order_by('-createdAt')
            serializer = CommentSerializer(comments, many=True)
            return Response(serializer.data)
        
        elif request.method == 'POST':
            if not request.user.is_authenticated:
                return Response({'error': 'Autenticazione richiesta'}, status=status.HTTP_401_UNAUTHORIZED)
            
            comment = Comment.objects.create(
                property=property,
                user=request.user,
                content=request.data.get('content')
            )
            serializer = CommentSerializer(comment)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    except Property.DoesNotExist:
        return Response({'error': 'Proprietà non trovata'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET', 'POST'])
def property_reviews(request, pk):
    try:
        property = Property.objects.get(pk=pk)
        
        if request.method == 'GET':
            reviews = property.reviews.all().order_by('-createdAt')
            serializer = ReviewSerializer(reviews, many=True)
            return Response(serializer.data)
        
        elif request.method == 'POST':
            if not request.user.is_authenticated:
                return Response({'error': 'Autenticazione richiesta'}, status=status.HTTP_401_UNAUTHORIZED)
            
            review = Review.objects.create(
                property=property,
                user=request.user,
                rating=request.data.get('rating'),
                comment=request.data.get('comment')
            )
            serializer = ReviewSerializer(review)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    except Property.DoesNotExist:
        return Response({'error': 'Proprietà non trovata'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([AllowAny])
def car_list(request):
    cars = Car.objects.all()
    serializer = CarSerializer(cars, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([AllowAny])
def car_detail(request, pk):
    try:
        car = Car.objects.get(pk=pk)
        serializer = CarSerializer(car)
        return Response(serializer.data)
    except Car.DoesNotExist:
        return Response({'error': 'Auto non trovata'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_property_booking(request):
    property_id = request.data.get('propertyId')
    try:
        property = Property.objects.get(pk=property_id)
        booking = PropertyBooking.objects.create(
            user=request.user,
            property=property,
            checkIn=request.data.get('checkIn'),
            checkOut=request.data.get('checkOut'),
            guests=request.data.get('guests'),
            totalPrice=request.data.get('totalPrice', property.pricePerNight)
        )
        serializer = PropertyBookingSerializer(booking)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except Property.DoesNotExist:
        return Response({'error': 'Proprietà non trovata'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_car_booking(request):
    car_id = request.data.get('carId')
    try:
        car = Car.objects.get(pk=car_id)
        booking = CarBooking.objects.create(
            user=request.user,
            car=car,
            pickupDate=request.data.get('pickupDate'),
            returnDate=request.data.get('returnDate'),
            pickupLocation=request.data.get('pickupLocation'),
            returnLocation=request.data.get('returnLocation'),
            totalPrice=request.data.get('totalPrice', car.pricePerDay)
        )
        serializer = CarBookingSerializer(booking)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except Car.DoesNotExist:
        return Response({'error': 'Auto non trovata'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def garage_vehicles(request):
    vehicles = Vehicle.objects.filter(user=request.user)
    serializer = VehicleSerializer(vehicles, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def garage_service_records(request):
    vehicles = Vehicle.objects.filter(user=request.user)
    records = ServiceRecord.objects.filter(vehicle__in=vehicles).order_by('-date')
    serializer = ServiceRecordSerializer(records, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_garage_booking(request):
    vehicle_id = request.data.get('vehicleId')
    try:
        vehicle = Vehicle.objects.get(pk=vehicle_id, user=request.user)
        booking = GarageBooking.objects.create(
            user=request.user,
            vehicle=vehicle,
            serviceType=request.data.get('serviceType'),
            scheduledDate=request.data.get('preferredDate'),
            notes=request.data.get('notes', '')
        )
        serializer = GarageBookingSerializer(booking)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except Vehicle.DoesNotExist:
        return Response({'error': 'Veicolo non trovato'}, status=status.HTTP_404_NOT_FOUND)
