import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Fuel, Gauge } from 'lucide-react';

export default function CarCard({ car, onBook }) {
  return (
    <Card className="overflow-hidden hover-elevate" data-testid={`card-car-${car.id}`}>
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={car.image}
          alt={`${car.brand} ${car.model}`}
          className="w-full h-full object-contain p-4"
        />
        {!car.available && (
          <Badge className="absolute top-3 left-3 bg-destructive">
            Non disponibile
          </Badge>
        )}
      </div>

      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-heading font-bold text-xl mb-1">
              {car.brand} {car.model}
            </h3>
            <p className="text-sm text-muted-foreground">{car.year}</p>
          </div>
          <div className="text-right">
            <div className="font-bold text-2xl">€{car.pricePerDay}</div>
            <div className="text-sm text-muted-foreground">/giorno</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted">
            <Gauge className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium">{car.transmission}</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted">
            <Fuel className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium">{car.fuelType}</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium">{car.seats} posti</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {car.features.map((feature, idx) => {
            if (idx >= 3) return null;
            return (
              <Badge key={idx} variant="secondary" className="text-xs">
                {feature}
              </Badge>
            );
          })}
          {car.features.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +altre
            </Badge>
          )}
        </div>

        <Button 
          className="w-full" 
          disabled={!car.available}
          onClick={onBook}
          data-testid={`button-book-${car.id}`}
        >
          {car.available ? 'Prenota Ora' : 'Non Disponibile'}
        </Button>
      </CardContent>
    </Card>
  );
}
