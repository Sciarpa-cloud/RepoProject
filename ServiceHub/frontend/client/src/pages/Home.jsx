import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Car, Wrench, Star, Shield, Clock } from 'lucide-react';
import heroImage from '@assets/generated_images/Modern_luxury_apartment_hero_image_54a8dd2a.png';

export default function Home() {
  const services = [
    {
      icon: Calendar,
      title: 'Booking',
      description: 'Trova e prenota la casa perfetta per le tue vacanze. Sfoglia migliaia di annunci verificati.',
      link: '/booking',
      color: 'text-blue-500',
    },
    {
      icon: Car,
      title: 'Rentals',
      description: 'Noleggia l\'auto ideale per il tuo viaggio. Ampia selezione di veicoli a prezzi competitivi.',
      link: '/rentals',
      color: 'text-purple-500',
    },
    {
      icon: Wrench,
      title: 'Garage',
      description: 'Gestisci la manutenzione della tua auto. Prenota servizi e monitora lo storico interventi.',
      link: '/garage',
      color: 'text-green-500',
    },
  ];

  const features = [
    {
      icon: Shield,
      title: 'Pagamenti Sicuri',
      description: 'Transazioni protette e garantite',
    },
    {
      icon: Star,
      title: 'Vendor Verificati',
      description: 'Solo partner certificati e affidabili',
    },
    {
      icon: Clock,
      title: 'Supporto 24/7',
      description: 'Assistenza sempre disponibile',
    },
  ];

  return (
    <div className="min-h-screen">
      <section 
        className="relative h-screen flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <h1 className="font-heading font-extrabold text-white mb-6" style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)' }}>
            Il Tuo Hub per Ogni Servizio
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto font-medium">
            Prenota case, noleggia auto e gestisci la manutenzione del tuo veicolo. 
            Tutto in un'unica piattaforma sicura e intuitiva.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/booking">
              <Button 
                size="lg" 
                className="min-w-[200px] text-lg h-12"
                data-testid="button-hero-booking"
              >
                <Calendar className="w-5 h-5 mr-2" />
                Esplora Case
              </Button>
            </Link>
            <Link href="/rentals">
              <Button 
                size="lg" 
                variant="outline"
                className="min-w-[200px] text-lg h-12 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20"
                data-testid="button-hero-rentals"
              >
                <Car className="w-5 h-5 mr-2" />
                Noleggia Auto
              </Button>
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex flex-col items-center gap-2 text-white">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="text-sm text-white/80">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl md:text-5xl font-bold mb-4">
              I Nostri Servizi
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Scopri tutte le soluzioni che ServiceHub offre per semplificare la tua vita
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Card key={service.title} className="hover-elevate overflow-visible" data-testid={`card-service-${service.title.toLowerCase()}`}>
                  <CardContent className="p-8">
                    <div className={`w-16 h-16 rounded-lg bg-accent flex items-center justify-center mb-6 ${service.color}`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="font-heading text-2xl font-bold mb-3">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      {service.description}
                    </p>
                    <Link href={service.link}>
                      <Button className="w-full" data-testid={`button-service-${service.title.toLowerCase()}`}>
                        Scopri di più
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-muted">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-6">
            Pronto a Iniziare?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Unisciti a migliaia di utenti soddisfatti. Registrati oggi e scopri tutti i vantaggi.
          </p>
          <Link href="/register">
            <Button size="lg" className="min-w-[200px]" data-testid="button-cta-register">
              Registrati Gratuitamente
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
