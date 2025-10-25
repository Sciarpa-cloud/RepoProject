from django.core.management.base import BaseCommand
from api.models import User, Property, Car, Vehicle, ServiceRecord
from django.contrib.auth.hashers import make_password
from datetime import date

class Command(BaseCommand):
    help = 'Popola il database con dati di esempio'
    
    def handle(self, *args, **kwargs):
        self.stdout.write('Popolamento database...')
        
        User.objects.all().delete()
        Property.objects.all().delete()
        Car.objects.all().delete()
        Vehicle.objects.all().delete()
        ServiceRecord.objects.all().delete()
        
        user1 = User.objects.create(
            username='mario@email.com',
            email='mario@email.com',
            password=make_password('password123'),
            firstName='Mario',
            lastName='Rossi',
            role='customer'
        )
        
        host1 = User.objects.create(
            username='giuseppe@email.com',
            email='giuseppe@email.com',
            password=make_password('password123'),
            firstName='Giuseppe',
            lastName='Bianchi',
            role='host',
            avatar='https://ui-avatars.com/api/?name=Giuseppe+Bianchi'
        )
        
        Property.objects.create(
            title='Appartamento Vista Mare',
            description='Bellissimo appartamento con vista panoramica sul mare. Perfetto per vacanze rilassanti.',
            location='Rimini, Italia',
            pricePerNight=89.00,
            images=['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', 
                    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
            bedrooms=2,
            bathrooms=1,
            maxGuests=4,
            amenities=['WiFi', 'Aria Condizionata', 'Cucina', 'Parcheggio'],
            host=host1
        )
        
        Property.objects.create(
            title='Villa con Piscina',
            description='Lussuosa villa con piscina privata. Ideale per famiglie.',
            location='Firenze, Italia',
            pricePerNight=150.00,
            images=['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
                    'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800'],
            bedrooms=3,
            bathrooms=2,
            maxGuests=6,
            amenities=['WiFi', 'Piscina', 'Giardino', 'BBQ', 'Parcheggio'],
            host=host1
        )
        
        Property.objects.create(
            title='Appartamento Centro Storico',
            description='Accogliente appartamento nel cuore del centro storico.',
            location='Roma, Italia',
            pricePerNight=120.00,
            images=['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
            bedrooms=1,
            bathrooms=1,
            maxGuests=2,
            amenities=['WiFi', 'Aria Condizionata', 'Cucina'],
            host=host1
        )
        
        Car.objects.create(
            brand='Fiat',
            model='500',
            year=2023,
            type='sedan',
            pricePerDay=35.00,
            image='https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
            seats=4,
            transmission='manual',
            fuelType='gasoline',
            features=['Bluetooth', 'A/C', 'USB'],
            available=True,
            description='Compatta e perfetta per la città'
        )
        
        Car.objects.create(
            brand='Volkswagen',
            model='Golf',
            year=2024,
            type='sedan',
            pricePerDay=50.00,
            image='https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800',
            seats=5,
            transmission='automatic',
            fuelType='gasoline',
            features=['Bluetooth', 'A/C', 'GPS', 'Cruise Control'],
            available=True,
            description='Comoda e spaziosa'
        )
        
        Car.objects.create(
            brand='BMW',
            model='X5',
            year=2024,
            type='suv',
            pricePerDay=120.00,
            image='https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800',
            seats=7,
            transmission='automatic',
            fuelType='diesel',
            features=['Bluetooth', 'A/C', 'GPS', 'Leather Seats', '4WD'],
            available=True,
            description='SUV di lusso per viaggi confortevoli'
        )
        
        Car.objects.create(
            brand='Tesla',
            model='Model 3',
            year=2024,
            type='electric',
            pricePerDay=90.00,
            image='https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
            seats=5,
            transmission='automatic',
            fuelType='electric',
            features=['Autopilot', 'Supercharger', 'Premium Audio', 'Panoramic Roof'],
            available=True,
            description='Auto elettrica all avanguardia'
        )
        
        vehicle = Vehicle.objects.create(
            user=user1,
            make='Volkswagen',
            model='Golf',
            year=2020,
            plate='AB123CD',
            vin='WVWZZZ1KZBW123456'
        )
        
        ServiceRecord.objects.create(
            vehicle=vehicle,
            serviceType='Tagliando',
            date=date(2024, 9, 15),
            mileage=45000,
            cost=250.00,
            description='Cambio olio e filtri',
            mechanic='Officina Mario Rossi'
        )
        
        ServiceRecord.objects.create(
            vehicle=vehicle,
            serviceType='Revisione',
            date=date(2024, 6, 10),
            mileage=42000,
            cost=80.00,
            description='Revisione periodica obbligatoria',
            mechanic='Motorizzazione Civile'
        )
        
        self.stdout.write(self.style.SUCCESS('✅ Database popolato con successo!'))
        self.stdout.write(f'  - 2 utenti creati')
        self.stdout.write(f'  - 3 proprietà create')
        self.stdout.write(f'  - 4 auto create')
        self.stdout.write(f'  - 1 veicolo e 2 servizi creati')
        self.stdout.write('')
        self.stdout.write('Credenziali test:')
        self.stdout.write('  Email: mario@email.com')
        self.stdout.write('  Password: password123')
