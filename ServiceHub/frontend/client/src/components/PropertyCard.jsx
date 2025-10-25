import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export default function PropertyCard({ property, isLiked = false, onViewDetails }) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [liked, setLiked] = useState(isLiked);
  const [likesCount, setLikesCount] = useState(property.likeCount);
  const [liking, setLiking] = useState(false);

  const handleLike = async (e) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast({
        title: 'Accesso richiesto',
        description: 'Devi effettuare l\'accesso per mettere like',
        variant: 'destructive',
      });
      return;
    }

    if (liking) return;

    setLiking(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/properties/${property.id}/like/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({}),
      });

      const data = await response.json();

      if (response.ok) {
        setLiked(data.isLiked);
        setLikesCount(data.likeCount);
      } else {
        throw new Error(data.error || 'Errore');
      }
    } catch (error) {
      toast({
        title: 'Errore',
        description: 'Non è stato possibile aggiornare il like',
        variant: 'destructive',
      });
    } finally {
      setLiking(false);
    }
  };

  return (
    <Card 
      className="overflow-hidden hover-elevate cursor-pointer group"
      onClick={onViewDetails}
      data-testid={`card-property-${property.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        
        <Button
          variant="ghost"
          size="icon"
          className={`absolute top-3 right-3 bg-white/90 backdrop-blur-sm hover:bg-white ${liked ? 'text-red-500' : 'text-gray-600'}`}
          onClick={handleLike}
          data-testid={`button-like-${property.id}`}
        >
          <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
        </Button>

        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg">
          <span className="font-bold text-lg">€{property.pricePerNight}</span>
          <span className="text-sm text-muted-foreground">/notte</span>
        </div>

        {!property.available && (
          <Badge className="absolute top-3 left-3 bg-destructive">
            Non disponibile
          </Badge>
        )}
      </div>

      <CardContent className="p-4">
        <h3 className="font-heading font-bold text-xl mb-2 line-clamp-1">
          {property.title}
        </h3>
        
        <div className="text-muted-foreground mb-3">
          <span className="text-sm line-clamp-1">{property.location}</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          <span>{property.bedrooms} camere</span>
          <span>{property.bathrooms} bagni</span>
          <span>{property.maxGuests} ospiti</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {likesCount} {likesCount === 1 ? 'like' : 'likes'}
          </span>
          <Button size="sm" data-testid={`button-view-${property.id}`}>
            Visualizza
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
