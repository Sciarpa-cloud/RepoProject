import { useState } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'wouter';
import { User, Briefcase } from 'lucide-react';

export default function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    businessName: '',
    taxId: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Il nome è obbligatorio';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Il cognome è obbligatorio';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'L\'email è obbligatoria';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email non valida';
    }

    if (!formData.password) {
      newErrors.password = 'La password è obbligatoria';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La password deve essere di almeno 6 caratteri';
    }

    if (selectedRole === 'vendor') {
      if (!formData.businessName.trim()) {
        newErrors.businessName = 'Il nome dell\'attività è obbligatorio';
      }
      if (!formData.taxId.trim()) {
        newErrors.taxId = 'Il codice fiscale/P.IVA è obbligatorio';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const backendRole = selectedRole === 'user' ? 'customer' : 'host';
      
      const requestData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: backendRole
      };

      if (selectedRole === 'vendor') {
        requestData.businessName = formData.businessName;
        requestData.taxId = formData.taxId;
      }

      const response = await fetch('/api/auth/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Errore durante la registrazione');
      }

      login(data.token, data.user);
      
      toast({
        title: 'Registrazione completata',
        description: 'Benvenuto su ServiceHub!',
      });
      
      setLocation('/');
    } catch (error) {
      toast({
        title: 'Errore',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const selectRole = (role) => {
    setSelectedRole(role);
  };

  if (!selectedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-20 bg-muted">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-heading font-bold mb-3">
              Scegli il tuo ruolo
            </h1>
            <p className="text-muted-foreground text-lg">
              Seleziona come vuoi utilizzare ServiceHub
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card 
              className="hover-elevate cursor-pointer transition-all"
              onClick={() => selectRole('user')}
              data-testid="card-role-user"
            >
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-heading font-bold mb-3">Cliente</h3>
                <p className="text-muted-foreground mb-6">
                  Prenota case, noleggia auto e gestisci la manutenzione del tuo veicolo
                </p>
                <ul className="text-sm text-left space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span>Cerca e prenota proprietà</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span>Noleggia veicoli</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span>Gestisci servizi auto</span>
                  </li>
                </ul>
                <Button className="w-full" data-testid="button-select-user">
                  Continua come Cliente
                </Button>
              </CardContent>
            </Card>

            <Card 
              className="hover-elevate cursor-pointer transition-all"
              onClick={() => selectRole('vendor')}
              data-testid="card-role-vendor"
            >
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-6">
                  <Briefcase className="w-10 h-10 text-accent-foreground" />
                </div>
                <h3 className="text-2xl font-heading font-bold mb-3">Venditore</h3>
                <p className="text-muted-foreground mb-6">
                  Offri i tuoi servizi e gestisci le tue proprietà sulla piattaforma
                </p>
                <ul className="text-sm text-left space-y-2 mb-6">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-foreground" />
                    <span>Pubblica annunci proprietà</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-foreground" />
                    <span>Gestisci prenotazioni</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-foreground" />
                    <span>Monitora recensioni</span>
                  </li>
                </ul>
                <Button className="w-full" variant="secondary" data-testid="button-select-vendor">
                  Continua come Venditore
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20 bg-muted">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedRole(null)}
              data-testid="button-back"
            >
              ← Indietro
            </Button>
          </div>
          <CardTitle className="text-2xl font-heading font-bold">
            Registrati come {selectedRole === 'user' ? 'Cliente' : 'Venditore'}
          </CardTitle>
          <CardDescription>
            Compila i campi per creare il tuo account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Nome</label>
              <Input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Mario"
                data-testid="input-first-name"
              />
              {errors.firstName && (
                <p className="text-sm text-destructive mt-1">{errors.firstName}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Cognome</label>
              <Input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Rossi"
                data-testid="input-last-name"
              />
              {errors.lastName && (
                <p className="text-sm text-destructive mt-1">{errors.lastName}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Email</label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="mario@email.com"
                data-testid="input-email"
              />
              {errors.email && (
                <p className="text-sm text-destructive mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Password</label>
              <Input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                data-testid="input-password"
              />
              {errors.password && (
                <p className="text-sm text-destructive mt-1">{errors.password}</p>
              )}
            </div>

            {selectedRole === 'vendor' && (
              <>
                <div>
                  <label className="text-sm font-medium mb-2 block">Nome Attività</label>
                  <Input
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleChange}
                    placeholder="La Mia Azienda SRL"
                    data-testid="input-business-name"
                  />
                  {errors.businessName && (
                    <p className="text-sm text-destructive mt-1">{errors.businessName}</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Codice Fiscale / P.IVA</label>
                  <Input
                    name="taxId"
                    value={formData.taxId}
                    onChange={handleChange}
                    placeholder="IT12345678901"
                    data-testid="input-tax-id"
                  />
                  {errors.taxId && (
                    <p className="text-sm text-destructive mt-1">{errors.taxId}</p>
                  )}
                </div>
              </>
            )}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={loading}
              data-testid="button-submit"
            >
              {loading ? 'Registrazione in corso...' : 'Registrati'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Hai già un account?{' '}
              <Link 
                href="/login" 
                className="text-primary hover:underline font-medium" 
                data-testid="link-login"
              >
                Accedi
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
