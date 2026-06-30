import { useState } from 'react';
import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { useRegisterUser, useRegisterWorker, useListCategories } from '@workspace/api-client-react';
import { Eye, EyeOff, Loader2, ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck, Clock, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

const LIMA_DISTRICTS = [
  'Miraflores', 'San Isidro', 'Surco', 'La Molina', 'Barranco', 'Chorrillos',
  'San Borja', 'Lince', 'Jesús María', 'Magdalena', 'San Miguel', 'Pueblo Libre',
  'Breña', 'Rímac', 'El Agustino', 'La Victoria', 'San Luis', 'Ate', 'Santa Anita',
  'Los Olivos', 'San Martín de Porres', 'Independencia', 'Comas', 'Carabayllo',
  'San Juan de Miraflores', 'Villa El Salvador', 'Villa María del Triunfo', 'Lurín',
];

const PAYMENT_METHODS = ['Efectivo', 'Yape', 'Plin', 'Tarjeta', 'Transferencia'];

const step1Schema = z.object({
  firstName: z.string().min(2, 'Al menos 2 caracteres'),
  lastName: z.string().min(2, 'Al menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().min(9, 'Teléfono inválido — mín. 9 dígitos').max(15),
  dni: z.string().min(8, 'DNI debe tener 8 dígitos').max(8, 'DNI debe tener 8 dígitos'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
});

const step2Schema = z.object({
  categoryId: z.coerce.number().min(1, 'Selecciona una categoría'),
  specialty: z.string().min(3, 'Ingresa tu especialidad principal'),
  experienceYears: z.coerce.number().min(0, 'Años de experiencia inválidos'),
  district: z.string().min(2, 'Selecciona tu distrito'),
  description: z.string().min(50, 'Describe tu experiencia con al menos 50 caracteres (actualmente describes: cuéntanos qué haces, cuántos años tienes, tipo de clientes, etc.)'),
});

const step3Schema = z.object({
  priceFrom: z.coerce.number().min(30, 'El precio mínimo es S/ 30'),
  schedule: z.string().min(3, 'Indica tu horario habitual'),
  paymentMethods: z.array(z.string()).min(1, 'Selecciona al menos un método de pago'),
  backgroundCheck: z.boolean().refine(v => v === true, 'Debes aceptar la revisión de antecedentes'),
  termsAccepted: z.boolean().refine(v => v === true, 'Debes aceptar los términos'),
});

const fullSchema = step1Schema.and(step2Schema).and(step3Schema);
type FullFormValues = z.infer<typeof fullSchema>;

const STEPS = [
  { title: 'Datos personales', desc: 'Tu información y credenciales de acceso' },
  { title: 'Perfil profesional', desc: 'Tu especialidad y zona de trabajo en Lima' },
  { title: 'Servicio y verificación', desc: 'Tarifas, horarios y consentimientos' },
];

export default function RegisterWorker() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPayments, setSelectedPayments] = useState<string[]>(['Efectivo', 'Yape']);

  const { data: categories } = useListCategories();
  const registerUserMutation = useRegisterUser();
  const registerWorkerMutation = useRegisterWorker();

  const form = useForm<FullFormValues>({
    resolver: zodResolver(
      step === 1 ? step1Schema : step === 2 ? step2Schema : step3Schema
    ),
    defaultValues: {
      firstName: '', lastName: '', email: '', phone: '', dni: '', password: '', confirmPassword: '',
      categoryId: 0, specialty: '', experienceYears: 0, district: '', description: '',
      priceFrom: 80, schedule: 'Lunes a Sábado, 8am - 6pm',
      paymentMethods: ['Efectivo', 'Yape'], backgroundCheck: false, termsAccepted: false,
    },
    mode: 'onChange',
  });

  const nextStep = async () => {
    let fields: any[] = [];
    if (step === 1) fields = ['firstName', 'lastName', 'email', 'phone', 'dni', 'password', 'confirmPassword'];
    if (step === 2) fields = ['categoryId', 'specialty', 'experienceYears', 'district', 'description'];
    const isValid = await form.trigger(fields);
    if (isValid) setStep(s => s + 1);
  };

  const togglePayment = (method: string) => {
    const updated = selectedPayments.includes(method)
      ? selectedPayments.filter(m => m !== method)
      : [...selectedPayments, method];
    setSelectedPayments(updated);
    form.setValue('paymentMethods', updated);
  };

  const onSubmit = async (data: FullFormValues) => {
    if (selectedPayments.length === 0) {
      toast({ title: 'Selecciona al menos un método de pago', variant: 'destructive' });
      return;
    }
    try {
      const userRes = await registerUserMutation.mutateAsync({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          password: data.password,
          role: 'worker',
          city: 'Lima',
        }
      });

      login(userRes.token);

      await registerWorkerMutation.mutateAsync({
        data: {
          categoryId: data.categoryId,
          specialty: data.specialty,
          experienceYears: data.experienceYears,
          city: 'Lima',
          district: data.district,
          description: data.description,
          priceFrom: data.priceFrom,
          schedule: data.schedule,
          paymentMethods: selectedPayments,
        }
      });

      setLocation('/worker-dashboard');
      toast({
        title: '✅ ¡Solicitud enviada!',
        description: 'Tu perfil está en revisión. Te notificaremos en 1-3 días hábiles.',
      });
    } catch (error: any) {
      toast({
        title: 'Error al registrar',
        description: error?.data?.error || 'Ocurrió un error. Verifica tus datos e intenta nuevamente.',
        variant: 'destructive',
      });
    }
  };

  const isPending = registerUserMutation.isPending || registerWorkerMutation.isPending;

  return (
    <Layout hideFooter>
      <div className="flex-1 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-900/20 py-12">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <Link href="/" className="inline-block mb-5">
              <span className="text-3xl font-black text-primary tracking-tight">FIXYA</span>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight mb-2">Únete como Profesional</h1>
            <p className="text-muted-foreground">Consigue más clientes en Lima y haz crecer tu negocio.</p>
            
            {/* Trust indicators */}
            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-green-500" /> Perfil verificado</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-primary" /> Aprobación 1-3 días</span>
              <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-yellow-500" /> Bono de bienvenida</span>
            </div>
          </div>

          {/* Step indicator */}
          <div className="flex items-center justify-center mb-8">
            {STEPS.map((s, i) => (
              <div key={i} className="flex items-center">
                <div className={`flex flex-col items-center ${i < STEPS.length - 1 ? 'mr-0' : ''}`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-muted text-muted-foreground'}`}>
                    {step > i + 1 ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                  </div>
                  <span className="text-xs text-muted-foreground mt-1 hidden sm:block whitespace-nowrap">{s.title}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`h-0.5 w-16 sm:w-24 mx-2 mt-0 sm:-mt-4 rounded transition-all ${step > i + 1 ? 'bg-green-500' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>

          <Card className="border-border shadow-lg">
            <CardHeader className="space-y-1">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">{STEPS[step - 1].title}</CardTitle>
                <Badge variant="secondary">Paso {step} de 3</Badge>
              </div>
              <CardDescription>{STEPS[step - 1].desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  
                  {/* STEP 1 */}
                  <div className={step !== 1 ? 'hidden' : 'space-y-4'}>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="firstName" render={({ field }) => (
                        <FormItem><FormLabel>Nombre *</FormLabel><FormControl><Input placeholder="Juan" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name="lastName" render={({ field }) => (
                        <FormItem><FormLabel>Apellido *</FormLabel><FormControl><Input placeholder="Pérez" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="dni" render={({ field }) => (
                      <FormItem>
                        <FormLabel>DNI *</FormLabel>
                        <FormControl><Input placeholder="12345678" maxLength={8} {...field} /></FormControl>
                        <FormDescription>Número de documento de identidad — 8 dígitos</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Celular *</FormLabel>
                        <FormControl><Input placeholder="+51 987 654 321" {...field} /></FormControl>
                        <FormDescription>Número donde los clientes podrán contactarte</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem><FormLabel>Correo electrónico *</FormLabel><FormControl><Input type="email" placeholder="tu@correo.com" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="password" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contraseña *</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input type={showPassword ? 'text' : 'password'} placeholder="••••••••" {...field} />
                              <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </Button>
                            </div>
                          </FormControl>
                          <FormDescription>Mínimo 8 caracteres</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                        <FormItem><FormLabel>Confirmar contraseña *</FormLabel><FormControl><Input type={showPassword ? 'text' : 'password'} placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                  </div>

                  {/* STEP 2 */}
                  <div className={step !== 2 ? 'hidden' : 'space-y-4'}>
                    <FormField control={form.control} name="categoryId" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Categoría principal *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value ? String(field.value) : undefined}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tu oficio" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {categories?.map((cat) => (
                              <SelectItem key={cat.id} value={String(cat.id)}>{cat.icon} {cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="specialty" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Especialidad *</FormLabel>
                        <FormControl><Input placeholder="Ej. Electricista Residencial, Plomero de urgencias..." {...field} /></FormControl>
                        <FormDescription>Un título corto que verán los clientes en tu perfil</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="experienceYears" render={({ field }) => (
                        <FormItem><FormLabel>Años de experiencia *</FormLabel><FormControl><Input type="number" min="0" max="50" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name="district" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Distrito donde trabajas *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Tu distrito en Lima" /></SelectTrigger></FormControl>
                            <SelectContent>
                              {LIMA_DISTRICTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción profesional *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Cuéntanos tu experiencia, tipo de trabajos que realizas, por qué los clientes deben elegirte, si tienes equipos propios, garantías que ofreces..."
                            className="min-h-[140px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>Mínimo 50 caracteres. Una buena descripción aumenta tus contrataciones.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  {/* STEP 3 */}
                  <div className={step !== 3 ? 'hidden' : 'space-y-5'}>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="priceFrom" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Precio base (S/) *</FormLabel>
                          <FormControl><Input type="number" min="30" {...field} /></FormControl>
                          <FormDescription>Tarifa mínima de visita en soles</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="schedule" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Horario habitual *</FormLabel>
                          <FormControl><Input placeholder="Lunes a Sábado, 8am - 6pm" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    {/* Payment methods */}
                    <div>
                      <FormLabel>Métodos de pago que aceptas *</FormLabel>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {PAYMENT_METHODS.map(method => (
                          <button
                            key={method}
                            type="button"
                            onClick={() => togglePayment(method)}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${selectedPayments.includes(method) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border text-muted-foreground hover:border-primary/50'}`}
                          >
                            {method === 'Efectivo' ? '💵' : method === 'Yape' ? '💜' : method === 'Plin' ? '💙' : method === 'Tarjeta' ? '💳' : '🏦'} {method}
                          </button>
                        ))}
                      </div>
                      {selectedPayments.length === 0 && <p className="text-destructive text-xs mt-1">Selecciona al menos un método</p>}
                    </div>

                    {/* Upload notice */}
                    <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/30 rounded-xl p-4 text-sm">
                      <p className="font-semibold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4" /> Documentos de verificación
                      </p>
                      <ul className="text-blue-700 dark:text-blue-400 space-y-1 text-xs list-disc list-inside">
                        <li>Foto del DNI (ambas caras)</li>
                        <li>Selfie sosteniendo el DNI</li>
                        <li>Certificado de antecedentes policiales (no mayor a 3 meses)</li>
                        <li>Certificado de antecedentes penales (no mayor a 3 meses)</li>
                        <li>Foto de tus herramientas/equipos de trabajo</li>
                      </ul>
                      <p className="text-blue-600 dark:text-blue-500 mt-2 text-xs">
                        📧 Envía los documentos a: kevin.alban@unmsm.edu.pe — Te responderemos en 1-3 días hábiles.
                      </p>
                    </div>

                    {/* Consents */}
                    <FormField control={form.control} name="backgroundCheck" render={({ field }) => (
                      <FormItem className="flex items-start gap-3">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <div>
                          <FormLabel className="font-medium text-sm cursor-pointer">
                            Acepto la revisión de antecedentes policiales y penales *
                          </FormLabel>
                          <p className="text-xs text-muted-foreground">FIXYA revisará mis antecedentes para garantizar la seguridad de los clientes.</p>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="termsAccepted" render={({ field }) => (
                      <FormItem className="flex items-start gap-3">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <div>
                          <FormLabel className="font-medium text-sm cursor-pointer">
                            Acepto los Términos y Condiciones de FIXYA *
                          </FormLabel>
                          <p className="text-xs text-muted-foreground">Incluyendo el código de conducta y las políticas de la plataforma.</p>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-xl p-4 flex items-start gap-3">
                      <Clock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-semibold text-amber-800 dark:text-amber-300">Proceso de aprobación: 1-3 días hábiles</p>
                        <p className="text-amber-700 dark:text-amber-400 text-xs mt-1">
                          Nuestro equipo revisará tu perfil y documentos. Te notificaremos por correo y WhatsApp cuando tu cuenta esté activa. Este proceso riguroso protege la imagen de todos los profesionales en FIXYA.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Navigation */}
                  <div className="flex justify-between mt-6 pt-4 border-t">
                    {step > 1 ? (
                      <Button type="button" variant="outline" onClick={() => setStep(s => s - 1)}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Atrás
                      </Button>
                    ) : <div />}

                    {step < 3 ? (
                      <Button type="button" onClick={nextStep}>
                        Siguiente <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button type="submit" disabled={isPending}>
                        {isPending ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registrando...</>
                        ) : '✅ Enviar solicitud'}
                      </Button>
                    )}
                  </div>
                </form>
              </Form>
            </CardContent>
            {step === 1 && (
              <CardFooter className="pb-6 justify-center">
                <p className="text-sm text-muted-foreground">
                  ¿Ya tienes cuenta?{' '}
                  <Link href="/login" className="font-semibold text-primary hover:underline">Iniciar sesión</Link>
                </p>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
}
