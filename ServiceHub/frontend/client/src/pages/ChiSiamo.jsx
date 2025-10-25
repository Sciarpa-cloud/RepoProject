import { Card, CardContent } from '@/components/ui/card';
import { Users, Target, Award, Heart } from 'lucide-react';

export default function ChiSiamo() {
  const values = [
    {
      icon: Heart,
      title: 'Passione',
      description: 'Mettiamo il cuore in tutto ciò che facciamo per offrire la migliore esperienza',
    },
    {
      icon: Target,
      title: 'Innovazione',
      description: 'Utilizziamo le tecnologie più avanzate per semplificare la tua vita',
    },
    {
      icon: Award,
      title: 'Qualità',
      description: 'Selezioniamo solo i migliori partner per garantire standard elevati',
    },
    {
      icon: Users,
      title: 'Comunità',
      description: 'Creiamo un ecosistema di fiducia tra utenti e fornitori di servizi',
    },
  ];

  const milestones = [
    { year: '2020', event: 'Fondazione di ServiceHub' },
    { year: '2021', event: 'Lancio della sezione Booking' },
    { year: '2022', event: 'Espansione con Rentals e Garage' },
    { year: '2023', event: 'Oltre 10,000 utenti soddisfatti' },
    { year: '2024', event: 'Riconoscimento come miglior piattaforma multi-servizio' },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">
            Chi Siamo
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            ServiceHub è nata dalla visione di creare un unico punto di accesso per tutti i servizi 
            di cui hai bisogno: dalla casa perfetta per le vacanze, all'auto ideale per il tuo viaggio, 
            fino alla gestione della manutenzione del tuo veicolo.
          </p>
        </div>

        <section className="mb-20">
          <h2 className="text-3xl font-heading font-bold text-center mb-12">
            I Nostri Valori
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <Card key={value.title} className="text-center">
                  <CardContent className="p-6">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="font-heading font-bold text-xl mb-2">{value.title}</h3>
                    <p className="text-muted-foreground text-sm">{value.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
