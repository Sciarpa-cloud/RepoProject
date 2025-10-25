import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

const serviceTypes = [
  { name: 'Cambio Olio', description: '~45 min' },
  { name: 'Rotazione Pneumatici', description: '~30 min' },
  { name: 'Controllo Freni', description: '~60 min' },
  { name: 'Controllo Batteria', description: '~20 min' },
  { name: 'Diagnostica Motore', description: '~90 min' },
  { name: 'Servizio A/C', description: '~45 min' },
  { name: 'Allineamento Ruote', description: '~60 min' },
  { name: 'Ispezione Generale', description: '~120 min' },
];

export default function Garage() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [vehicles, setVehicles] = useState([]);
  const [serviceRecords, setServiceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceType: '',
    notes: '',
    preferredDate: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const loadData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      const vehiclesRes = await fetch('/api/garage/vehicles/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const vehiclesData = await vehiclesRes.json();
      if (vehiclesRes.ok) {
        setVehicles(vehiclesData);
      }

      const recordsRes = await fetch('/api/garage/service-records/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const recordsData = await recordsRes.json();
      if (recordsRes.ok) {
        setServiceRecords(recordsData);
      }
    } catch (error) {
      console.error('Errore caricamento dati:', error);
    } finally {
      setLoading(false);
    }
  };

  const openDialog = (serviceName) => {
    setSelectedService(serviceName);
    setFormData({
      vehicleId: vehicles.length > 0 ? vehicles[0].id : '',
      serviceType: serviceName,
      notes: '',
      preferredDate: ''
    });
    setErrors({});
    setDialogOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.vehicleId) {
      newErrors.vehicleId = 'Seleziona un veicolo';
    }

    if (!formData.serviceType) {
      newErrors.serviceType = 'Seleziona un tipo di servizio';
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = 'Seleziona una data';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/garage/bookings/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Errore durante la prenotazione');
      }

      toast({
        title: 'Prenotazione creata',
        description: 'Riceverai una conferma via email',
      });
      
      setDialogOpen(false);
      setFormData({ vehicleId: '', serviceType: '', notes: '', preferredDate: '' });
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('it-IT', { month: 'long' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen pt-20 pb-12 px-4 bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Accesso richiesto</CardTitle>
            <CardDescription>
              Devi effettuare l'accesso per gestire i servizi della tua auto
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-20 pb-12 px-4 bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Caricamento...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
            Garage
          </h1>
          <p className="text-muted-foreground">
            Gestisci la manutenzione e lo storico della tua auto
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Servizi Disponibili</CardTitle>
              <CardDescription>
                Prenota un servizio di manutenzione
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                {serviceTypes.map((service) => (
                  <Button
                    key={service.name}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-start gap-2 hover-elevate"
                    onClick={() => openDialog(service.name)}
                    data-testid={`button-service-${service.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <span className="font-semibold">{service.name}</span>
                    <span className="text-sm text-muted-foreground">{service.description}</span>
                  </Button>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t">
                <h4 className="font-semibold mb-3">Richiesta Personalizzata</h4>
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => openDialog('Richiesta Personalizzata')}
                  data-testid="button-custom-request"
                >
                  Descrivi il Problema
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Storico Interventi</CardTitle>
            <CardDescription>
              Tutti i servizi effettuati sui tuoi veicoli
            </CardDescription>
          </CardHeader>
          <CardContent>
            {serviceRecords.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Nessuno storico disponibile</p>
              </div>
            ) : (
              <div className="space-y-4">
                {serviceRecords.map((record) => (
                  <Card key={record.id} data-testid={`service-record-${record.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">{record.serviceType}</h4>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(record.date)}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">€{record.cost}</div>
                          {record.mileage && (
                            <div className="text-sm text-muted-foreground">{record.mileage} km</div>
                          )}
                        </div>
                      </div>
                      <p className="text-sm">{record.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Prenota {selectedService}</DialogTitle>
            <DialogDescription>
              Compila i dettagli per prenotare il servizio
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Veicolo</label>
              <select
                name="vehicleId"
                value={formData.vehicleId}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md"
                data-testid="select-vehicle"
              >
                {vehicles.length === 0 ? (
                  <option value="">Nessun veicolo registrato</option>
                ) : (
                  vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.make} {v.model} ({v.plate})
                    </option>
                  ))
                )}
              </select>
              {errors.vehicleId && (
                <p className="text-sm text-destructive mt-1">{errors.vehicleId}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Data Preferita</label>
              <Input
                type="date"
                name="preferredDate"
                value={formData.preferredDate}
                onChange={handleChange}
                data-testid="input-date"
              />
              {errors.preferredDate && (
                <p className="text-sm text-destructive mt-1">{errors.preferredDate}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Note aggiuntive (opzionale)</label>
              <Textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Descrivi eventuali problemi o richieste specifiche..."
                data-testid="input-notes"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={submitting || vehicles.length === 0}
              data-testid="button-submit-booking"
            >
              {submitting ? 'Prenotazione in corso...' : 'Prenota'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
