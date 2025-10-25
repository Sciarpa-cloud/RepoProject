import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import PropertyCard from '@/components/PropertyCard';
import { useAuth } from '@/contexts/AuthContext';

export default function Booking() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/properties/');
      const data = await response.json();
      if (response.ok) {
        setProperties(data);
      }
    } catch (error) {
      console.error('Errore caricamento proprietà:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProperties = properties.filter(property =>
    property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
              Scopri Case Uniche
            </h1>
            <p className="text-muted-foreground">
              Trova la casa perfetta per la tua prossima vacanza
            </p>
          </div>
          
          {user?.role === 'vendor' && (
            <Button onClick={() => setLocation('/booking/new')} data-testid="button-new-property">
              Nuovo Annuncio
            </Button>
          )}
        </div>

        <div className="relative mb-8">
          <Input
            placeholder="Cerca per località, titolo o descrizione..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search"
          />
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-xl font-semibold mb-2">Nessuna proprietà trovata</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'Prova a modificare i criteri di ricerca' : 'Nessuna proprietà disponibile al momento'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isLiked={property.isLiked}
                onViewDetails={() => setLocation(`/booking/${property.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
