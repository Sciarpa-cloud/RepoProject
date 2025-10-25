import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { Mail, Phone, MessageCircle, HelpCircle } from 'lucide-react';

const contactSchema = z.object({
  name: z.string().min(2, 'Il nome deve essere di almeno 2 caratteri'),
  email: z.string().email('Email non valida'),
  subject: z.string().min(5, 'L\'oggetto deve essere di almeno 5 caratteri'),
  message: z.string().min(20, 'Il messaggio deve essere di almeno 20 caratteri'),
});

export default function Supporto() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setTimeout(() => {
      toast({
        title: 'Messaggio inviato',
        description: 'Ti risponderemo il prima possibile',
      });
      form.reset();
      setIsSubmitting(false);
    }, 1000);
  };

  const faqs = [
    {
      question: 'Come posso prenotare una casa?',
      answer: 'Naviga nella sezione Booking, seleziona la proprietà desiderata, verifica la disponibilità e completa la prenotazione. Riceverai una conferma via email.',
    },
    {
      question: 'Quali documenti servono per noleggiare un\'auto?',
      answer: 'Serve una patente di guida valida, un documento d\'identità e una carta di credito per la cauzione.',
    },
    {
      question: 'Come funziona il servizio Garage?',
      answer: 'Registra il tuo veicolo, consulta lo storico degli interventi e prenota nuovi servizi di manutenzione direttamente dalla dashboard.',
    },
    {
      question: 'Posso cancellare una prenotazione?',
      answer: 'Sì, puoi cancellare le prenotazioni fino a 24 ore prima della data prevista. Consulta le condizioni specifiche di ogni servizio.',
    },
    {
      question: 'Come posso diventare un venditore?',
      answer: 'Registrati selezionando il ruolo "Venditore" durante la creazione dell\'account. Dovrai fornire i dati della tua attività e attendere la verifica.',
    },
    {
      question: 'I pagamenti sono sicuri?',
      answer: 'Sì, utilizziamo sistemi di pagamento certificati e crittografia SSL per proteggere tutte le transazioni.',
    },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">
            Centro Supporto
          </h1>
          <p className="text-xl text-muted-foreground">
            Siamo qui per aiutarti. Trova le risposte che cerchi o contattaci direttamente.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-heading font-bold text-xl mb-2">Email</h3>
              <p className="text-muted-foreground mb-3">supporto@servicehub.it</p>
              <p className="text-sm text-muted-foreground">Risposta entro 24 ore</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Phone className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-heading font-bold text-xl mb-2">Telefono</h3>
              <p className="text-muted-foreground mb-3">+39 02 1234 5678</p>
              <p className="text-sm text-muted-foreground">Lun-Ven 9:00-18:00</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-heading font-bold text-xl mb-2">Live Chat</h3>
              <p className="text-muted-foreground mb-3">Chat in tempo reale</p>
              <Button variant="outline" size="sm">
                Avvia Chat
              </Button>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Contattaci</CardTitle>
              <CardDescription>
                Compila il form e ti risponderemo al più presto
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome</FormLabel>
                        <FormControl>
                          <Input placeholder="Il tuo nome" data-testid="input-name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="tua@email.com" data-testid="input-email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Oggetto</FormLabel>
                        <FormControl>
                          <Input placeholder="Oggetto del messaggio" data-testid="input-subject" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Messaggio</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Descrivi il tuo problema o la tua richiesta..."
                            rows={5}
                            data-testid="input-message"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                    data-testid="button-submit"
                  >
                    {isSubmitting ? 'Invio in corso...' : 'Invia Messaggio'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
