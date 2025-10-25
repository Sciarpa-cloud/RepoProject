import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Star } from 'lucide-react';

export default function PropertyDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [property, setProperty] = useState(null);
  const [comments, setComments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  
  const [commentText, setCommentText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 2
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const propertyRes = await fetch(`/api/properties/${id}/`);
      const propertyData = await propertyRes.json();
      if (propertyRes.ok) {
        setProperty(propertyData);
      }

      const commentsRes = await fetch(`/api/properties/${id}/comments/`);
      const commentsData = await commentsRes.json();
      if (commentsRes.ok) {
        setComments(commentsData);
      }

      const reviewsRes = await fetch(`/api/properties/${id}/reviews/`);
      const reviewsData = await reviewsRes.json();
      if (reviewsRes.ok) {
        setReviews(reviewsData);
      }
    } catch (error) {
      console.error('Errore caricamento dati:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    
    if (!commentText.trim()) {
      toast({
        title: 'Errore',
        description: 'Il commento non può essere vuoto',
        variant: 'destructive',
      });
      return;
    }

    setSubmittingComment(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/properties/${id}/comments/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: commentText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Errore');
      }

      toast({ title: 'Commento pubblicato' });
      setCommentText('');
      loadData();
    } catch (error) {
      toast({
        title: 'Errore',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (reviewText.length < 10) {
      toast({
        title: 'Errore',
        description: 'La recensione deve essere di almeno 10 caratteri',
        variant: 'destructive',
      });
      return;
    }

    setSubmittingReview(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/properties/${id}/reviews/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Errore');
      }

      toast({ title: 'Recensione pubblicata' });
      setReviewText('');
      setReviewRating(5);
      loadData();
    } catch (error) {
      toast({
        title: 'Errore',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleBookingChange = (e) => {
    const { name, value } = e.target;
    setBookingData(prev => ({ ...prev, [name]: name === 'guests' ? parseInt(value) : value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateBooking = () => {
    const newErrors = {};

    if (!bookingData.checkIn) {
      newErrors.checkIn = 'Seleziona la data di check-in';
    }

    if (!bookingData.checkOut) {
      newErrors.checkOut = 'Seleziona la data di check-out';
    }

    if (bookingData.guests < 1) {
      newErrors.guests = 'Minimo 1 ospite';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!validateBooking()) {
      return;
    }

    setSubmittingBooking(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/bookings/properties/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ propertyId: id, ...bookingData }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Impossibile completare la prenotazione');
      }

      toast({
        title: 'Prenotazione confermata!',
        description: 'Riceverai una email di conferma',
      });
      
      setBookingDialogOpen(false);
      setBookingData({ checkIn: '', checkOut: '', guests: 2 });
    } catch (error) {
      toast({
        title: 'Errore',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setSubmittingBooking(false);
    }
  };

  const calculateNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('it-IT', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  if (loading || !property) {
    return (
      <div className="min-h-screen pt-20 pb-12 px-4 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Caricamento...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation('/booking')}
          className="mb-6"
          data-testid="button-back"
        >
          ← Torna alle proprietà
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <div className="aspect-video rounded-lg overflow-hidden">
                <img
                  src={property.images[selectedImage]}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx ? 'border-primary' : 'border-transparent'
                    }`}
                    data-testid={`button-image-${idx}`}
                  >
                    <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-heading font-bold mb-2">{property.title}</h1>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <span>{property.location}</span>
                    {reviews.length > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{averageRating}</span>
                        <span>({reviews.length} recensioni)</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 mb-6">
                <span className="font-medium">{property.bedrooms} camere</span>
                <span className="font-medium">{property.bathrooms} bagni</span>
                <span className="font-medium">{property.maxGuests} ospiti</span>
              </div>

              <Separator className="my-6" />

              <div className="mb-6">
                <h2 className="text-xl font-heading font-bold mb-3">Descrizione</h2>
                <p className="text-muted-foreground leading-relaxed">{property.description}</p>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-heading font-bold mb-3">Servizi</h2>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((amenity, idx) => (
                    <Badge key={idx} variant="secondary">{amenity}</Badge>
                  ))}
                </div>
              </div>

              <Separator className="my-6" />

              <div className="mb-6">
                <h2 className="text-xl font-heading font-bold mb-4">Recensioni ({reviews.length})</h2>
                
                {isAuthenticated && (
                  <Card className="mb-6">
                    <CardContent className="p-4">
                      <form onSubmit={handleReviewSubmit} className="space-y-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Valutazione</label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                className="transition-all"
                                data-testid={`button-star-${star}`}
                              >
                                <Star
                                  className={`w-8 h-8 ${
                                    star <= reviewRating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium mb-2 block">La tua recensione</label>
                          <Textarea
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder="Condividi la tua esperienza..."
                            data-testid="input-review"
                          />
                        </div>
                        
                        <Button type="submit" disabled={submittingReview} data-testid="button-submit-review">
                          Pubblica Recensione
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                )}

                <div className="space-y-4">
                  {reviews.map((review) => (
                    <Card key={review.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Avatar>
                            <AvatarFallback>U</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < review.rating
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {formatDate(review.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm">{review.comment}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <h2 className="text-xl font-heading font-bold mb-4">Commenti ({comments.length})</h2>
                
                {isAuthenticated && (
                  <Card className="mb-6">
                    <CardContent className="p-4">
                      <form onSubmit={handleCommentSubmit} className="flex gap-2">
                        <Input
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Scrivi un commento..."
                          data-testid="input-comment"
                        />
                        <Button type="submit" disabled={submittingComment} data-testid="button-submit-comment">
                          Invia
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                )}

                <div className="space-y-3">
                  {comments.map((comment) => (
                    <Card key={comment.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Avatar>
                            <AvatarFallback>U</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-sm">Utente</span>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(comment.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm">{comment.content}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-3xl font-bold">€{property.pricePerNight}</span>
                  <span className="text-muted-foreground">/notte</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {property.available ? (
                  <>
                    <Button 
                      className="w-full" 
                      size="lg" 
                      onClick={() => setBookingDialogOpen(true)}
                      data-testid="button-book-now"
                    >
                      Prenota Ora
                    </Button>

                    <div className="text-sm text-center text-muted-foreground">
                      Non ti verrà addebitato nulla in questa fase
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <Badge variant="destructive" className="mb-2">Non disponibile</Badge>
                    <p className="text-sm text-muted-foreground">
                      Questa proprietà non è attualmente disponibile
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Prenota {property.title}</DialogTitle>
            <DialogDescription>
              Completa i dettagli della prenotazione
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleBookingSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Check-in</label>
              <Input
                type="date"
                name="checkIn"
                value={bookingData.checkIn}
                onChange={handleBookingChange}
                data-testid="input-checkin"
              />
              {errors.checkIn && (
                <p className="text-sm text-destructive mt-1">{errors.checkIn}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Check-out</label>
              <Input
                type="date"
                name="checkOut"
                value={bookingData.checkOut}
                onChange={handleBookingChange}
                data-testid="input-checkout"
              />
              {errors.checkOut && (
                <p className="text-sm text-destructive mt-1">{errors.checkOut}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Ospiti</label>
              <Input
                type="number"
                name="guests"
                min="1"
                value={bookingData.guests}
                onChange={handleBookingChange}
                data-testid="input-guests"
              />
              {errors.guests && (
                <p className="text-sm text-destructive mt-1">{errors.guests}</p>
              )}
            </div>

            {bookingData.checkIn && bookingData.checkOut && (
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex justify-between mb-2">
                  <span>€{property.pricePerNight} × {calculateNights(bookingData.checkIn, bookingData.checkOut)} notti</span>
                  <span className="font-bold">
                    €{property.pricePerNight * calculateNights(bookingData.checkIn, bookingData.checkOut)}
                  </span>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submittingBooking} data-testid="button-confirm-booking">
              {submittingBooking ? 'Prenotazione...' : 'Conferma Prenotazione'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
