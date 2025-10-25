import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function CarBookingDialog({ car, open, onOpenChange }) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    pickupDate: '',
    returnDate: '',
    pickupLocation: '',
    returnLocation: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.pickupDate) {
      newErrors.pickupDate = 'Seleziona la data di ritiro';
    }

    if (!formData.returnDate) {
      newErrors.returnDate = 'Seleziona la data di restituzione';
    }

    if (!formData.pickupLocation.trim()) {
      newErrors.pickupLocation = 'Inserisci il luogo di ritiro';
    }

    if (!formData.returnLocation.trim()) {
      newErrors.returnLocation = 'Inserisci il luogo di restituzione';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateDays = () => {
    if (formData.pickupDate && formData.returnDate) {
      const start = new Date(formData.pickupDate);
      const end = new Date(formData.returnDate);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      return days > 0 ? days : 0;
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/bookings/cars/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ carId: car.id, ...formData }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Impossibile completare la prenotazione');
      }

      toast({
        title: 'Prenotazione confermata!',
        description: `La tua ${car.brand} ${car.model} ti aspetta`,
      });
      
      onOpenChange(false);
      setFormData({ pickupDate: '', returnDate: '', pickupLocation: '', returnLocation: '' });
    } catch (error) {
      toast({
        title: 'Errore',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const days = calculateDays();
  const estimatedTotal = days * car.pricePerDay;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-car-booking">
        <DialogHeader>
          <DialogTitle>Prenota {car.brand} {car.model}</DialogTitle>
          <DialogDescription>
            Completa i dettagli per noleggiare questo veicolo
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Data di Ritiro</label>
            <Input
              type="date"
              name="pickupDate"
              value={formData.pickupDate}
              onChange={handleChange}
              data-testid="input-pickup-date"
            />
            {errors.pickupDate && (
              <p className="text-sm text-destructive mt-1">{errors.pickupDate}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Data di Restituzione</label>
            <Input
              type="date"
              name="returnDate"
              value={formData.returnDate}
              onChange={handleChange}
              data-testid="input-return-date"
            />
            {errors.returnDate && (
              <p className="text-sm text-destructive mt-1">{errors.returnDate}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Luogo di Ritiro</label>
            <Input
              name="pickupLocation"
              value={formData.pickupLocation}
              onChange={handleChange}
              placeholder="es. Aeroporto Roma Fiumicino"
              data-testid="input-pickup-location"
            />
            {errors.pickupLocation && (
              <p className="text-sm text-destructive mt-1">{errors.pickupLocation}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Luogo di Restituzione</label>
            <Input
              name="returnLocation"
              value={formData.returnLocation}
              onChange={handleChange}
              placeholder="es. Aeroporto Roma Fiumicino"
              data-testid="input-return-location"
            />
            {errors.returnLocation && (
              <p className="text-sm text-destructive mt-1">{errors.returnLocation}</p>
            )}
          </div>

          {days > 0 && (
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span>€{car.pricePerDay}/giorno × {days} giorni</span>
                <span className="font-semibold">€{estimatedTotal}</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Totale Stimato</span>
                <span>€{estimatedTotal}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Il prezzo finale sarà calcolato al momento della conferma
              </p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={submitting || days === 0}
            data-testid="button-confirm-booking"
          >
            {submitting ? 'Prenotazione in corso...' : 'Conferma Prenotazione'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
