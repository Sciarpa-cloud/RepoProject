import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import CarCard from '@/components/CarCard';
import CarBookingDialog from '@/components/CarBookingDialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function Rentals() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [transmissionFilter, setTransmissionFilter] = useState('all');
  const [fuelFilter, setFuelFilter] = useState('all');
  const [selectedCar, setSelectedCar] = useState(null);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCars();
  }, []);

  const loadCars = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/cars/');
      const data = await response.json();
      if (response.ok) {
        setCars(data);
      }
    } catch (error) {
      console.error('Errore caricamento auto:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCars = cars.filter(car => {
    const matchesSearch = car.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         car.model.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTransmission = transmissionFilter === 'all' || car.transmission === transmissionFilter;
    const matchesFuel = fuelFilter === 'all' || car.fuelType === fuelFilter;
    return matchesSearch && matchesTransmission && matchesFuel;
  });

  const handleBook = (car) => {
    if (!isAuthenticated) {
      toast({
        title: 'Accesso richiesto',
        description: 'Devi effettuare l\'accesso per prenotare un\'auto',
        variant: 'destructive',
      });
      return;
    }
    setSelectedCar(car);
    setBookingDialogOpen(true);
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
            Noleggio Auto
          </h1>
          <p className="text-muted-foreground">
            Scegli il veicolo perfetto per il tuo viaggio
          </p>
        </div>

        <div className="bg-card p-6 rounded-lg mb-8 space-y-4">
          <div className="relative">
            <Input
              placeholder="Cerca per marca o modello..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Select value={transmissionFilter} onValueChange={setTransmissionFilter}>
              <SelectTrigger data-testid="select-transmission">
                <SelectValue placeholder="Tipo di cambio" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tutti i cambi</SelectItem>
                <SelectItem value="manual">Manuale</SelectItem>
                <SelectItem value="automatic">Automatico</SelectItem>
              </SelectContent>
            </Select>

            <Select value={fuelFilter} onValueChange={setFuelFilter}>
              <SelectTrigger data-testid="select-fuel">
                <SelectValue placeholder="Tipo di carburante" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tutti i carburanti</SelectItem>
                <SelectItem value="gasoline">Benzina</SelectItem>
                <SelectItem value="diesel">Diesel</SelectItem>
                <SelectItem value="electric">Elettrica</SelectItem>
                <SelectItem value="hybrid">Ibrida</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(transmissionFilter !== 'all' || fuelFilter !== 'all') && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTransmissionFilter('all');
                setFuelFilter('all');
              }}
              data-testid="button-clear-filters"
            >
              Cancella filtri
            </Button>
          )}
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-xl font-semibold mb-2">Nessuna auto trovata</h3>
            <p className="text-muted-foreground">
              Prova a modificare i filtri di ricerca
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onBook={() => handleBook(car)}
              />
            ))}
          </div>
        )}
      </div>
      
      {selectedCar && (
        <CarBookingDialog
          car={selectedCar}
          open={bookingDialogOpen}
          onOpenChange={setBookingDialogOpen}
        />
      )}
    </div>
  );
}
