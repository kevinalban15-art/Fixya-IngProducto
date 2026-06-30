import { Layout } from '@/components/layout';
import { useGetWorker, useListReviews, useCreateService, useAddFavorite, useRemoveFavorite } from '@workspace/api-client-react';
import { useRoute, Link } from 'wouter';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, MapPin, Clock, ShieldCheck, Heart, MessageCircle, Briefcase, Award, Languages, ChevronLeft, CheckCircle2, Calendar, CreditCard, Phone } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const LIMA_DISTRICTS = [
  'Miraflores', 'San Isidro', 'Surco', 'La Molina', 'Barranco', 'Chorrillos',
  'San Borja', 'Lince', 'Jesús María', 'Magdalena', 'San Miguel', 'Pueblo Libre',
  'Breña', 'Rímac', 'El Agustino', 'La Victoria', 'San Luis', 'Ate', 'Santa Anita',
  'Los Olivos', 'San Martín de Porres', 'Independencia', 'Comas', 'Carabayllo',
  'San Juan de Miraflores', 'Villa El Salvador', 'Villa María del Triunfo', 'Lurín',
];

const PAYMENT_ICONS: Record<string, string> = {
  'Efectivo': '💵', 'Yape': '💜', 'Plin': '💙', 'Tarjeta': '💳', 'Transferencia': '🏦',
};

const serviceSchema = z.object({
  description: z.string().min(10, 'Describe el problema con más detalle (mín. 10 caracteres)'),
  address: z.string().min(5, 'Proporciona una dirección completa'),
  district: z.string().optional(),
  scheduledAt: z.string().optional(),
  budget: z.string().optional(),
});

export default function WorkerProfile() {
  const [, params] = useRoute('/workers/:workerId');
  const workerId = Number(params?.workerId);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [requestOpen, setRequestOpen] = useState(false);

  const { data: worker, isLoading, refetch } = useGetWorker(workerId, {
    query: { enabled: !!workerId }
  });

  const { data: reviewsData } = useListReviews({ workerId }, {
    query: { enabled: !!workerId }
  });

  const createService = useCreateService();
  const addFav = useAddFavorite();
  const removeFav = useRemoveFavorite();

  const form = useForm<z.infer<typeof serviceSchema>>({
    resolver: zodResolver(serviceSchema),
    defaultValues: { description: '', address: '', district: '', scheduledAt: '', budget: '' }
  });

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Inicia sesión', description: 'Debes iniciar sesión para guardar favoritos', variant: 'destructive' });
      return;
    }
    if (worker?.isFavorited) {
      await removeFav.mutateAsync({ data: { workerId } });
      toast({ title: 'Removido de favoritos' });
    } else {
      await addFav.mutateAsync({ data: { workerId } });
      toast({ title: '❤️ Añadido a favoritos' });
    }
    refetch();
  };

  const onSubmitService = async (data: z.infer<typeof serviceSchema>) => {
    if (!isAuthenticated) {
      toast({ title: 'Inicia sesión', variant: 'destructive' });
      return;
    }
    try {
      const fullAddress = data.district ? `${data.address}, ${data.district}, Lima` : data.address;
      await createService.mutateAsync({
        data: {
          workerId,
          categoryId: worker!.categoryId,
          description: data.description,
          address: fullAddress,
          scheduledAt: data.scheduledAt || undefined,
        }
      });
      toast({ title: '✅ Solicitud enviada', description: 'El profesional revisará tu pedido pronto.' });
      setRequestOpen(false);
      form.reset();
    } catch {
      toast({ title: 'Error', description: 'No se pudo enviar la solicitud.', variant: 'destructive' });
    }
  };

  // Compute rating distribution
  const reviews = reviewsData?.reviews || [];
  const ratingCounts = [5, 4, 3, 2, 1].map(r => ({
    star: r,
    count: reviews.filter(rv => rv.rating === r).length,
  }));

  if (isLoading) {
    return <Layout><div className="flex-1 flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div></Layout>;
  }

  if (!worker) {
    return <Layout><div className="p-8 text-center"><h2 className="text-2xl font-bold">Profesional no encontrado</h2></div></Layout>;
  }

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <Layout>
      {/* Header */}
      <div className="bg-slate-50 dark:bg-slate-900/30 border-b border-border pt-8 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <Button variant="ghost" className="mb-6 -ml-4 text-muted-foreground" asChild>
            <Link href="/search"><ChevronLeft className="h-4 w-4 mr-1" /> Volver a resultados</Link>
          </Button>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="relative">
              <Avatar className="h-32 w-32 border-4 border-background shadow-xl">
                <AvatarImage src={worker.avatarUrl || undefined} />
                <AvatarFallback className="text-4xl bg-primary/10 text-primary">
                  {worker.firstName[0]}{worker.lastName[0]}
                </AvatarFallback>
              </Avatar>
              {worker.isAvailable && (
                <span className="absolute bottom-2 right-2 w-5 h-5 bg-green-500 border-2 border-white rounded-full shadow" title="Disponible" />
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-3xl font-black">{worker.firstName} {worker.lastName}</h1>
                  {worker.isVerified && (
                    <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-900/50 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verificado
                    </Badge>
                  )}
                  {worker.isAvailable ? (
                    <Badge className="bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400 border-green-200 dark:border-green-900/30">🟢 Disponible</Badge>
                  ) : (
                    <Badge variant="secondary">🔴 No disponible</Badge>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={toggleFavorite} title="Guardar en favoritos">
                    <Heart className={`h-5 w-5 ${worker.isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                  </Button>
                  <Button variant="outline" asChild>
                    <a href={`https://wa.me/51923073349?text=Hola%2C%20me%20interesa%20contratar%20a%20${encodeURIComponent(worker.firstName + ' ' + worker.lastName)}`} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4 mr-2 text-green-500" /> WhatsApp
                    </a>
                  </Button>
                </div>
              </div>

              <p className="text-xl text-primary font-semibold mb-4">{worker.specialty}</p>

              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5 bg-background px-3 py-1.5 rounded-full border border-border shadow-sm">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-bold text-foreground">{avgRating > 0 ? avgRating.toFixed(1) : 'Nuevo'}</span>
                  <span>({worker.reviewCount} reseñas)</span>
                </div>
                <div className="flex items-center gap-1.5 bg-background px-3 py-1.5 rounded-full border border-border shadow-sm">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{worker.district ? `${worker.district}, Lima` : worker.city}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-background px-3 py-1.5 rounded-full border border-border shadow-sm">
                  <Briefcase className="h-4 w-4 text-primary" />
                  <span>{worker.completedJobs} trabajos completados</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="container mx-auto px-4 max-w-5xl -mt-8 relative z-10 mb-20">
        <div className="grid md:grid-cols-3 gap-8">

          {/* Left: Tabs */}
          <div className="md:col-span-2">
            <Card className="shadow-lg border-border">
              <CardContent className="p-0">
                <Tabs defaultValue="info" className="w-full">
                  <div className="border-b px-6">
                    <TabsList className="h-14 bg-transparent gap-6">
                      <TabsTrigger value="info" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 h-14">Información</TabsTrigger>
                      <TabsTrigger value="gallery" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 h-14">Galería</TabsTrigger>
                      <TabsTrigger value="reviews" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 h-14">Reseñas ({worker.reviewCount})</TabsTrigger>
                    </TabsList>
                  </div>

                  <div className="p-6">
                    {/* Info Tab */}
                    <TabsContent value="info" className="m-0 space-y-8 animate-in fade-in">
                      <div>
                        <h3 className="font-bold text-lg mb-3">Sobre {worker.firstName}</h3>
                        <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{worker.description}</p>
                      </div>

                      {worker.servicesOffered?.length > 0 && (
                        <div>
                          <h3 className="font-bold text-lg mb-3">Servicios que ofrezco</h3>
                          <div className="flex flex-wrap gap-2">
                            {worker.servicesOffered.map((s: string) => (
                              <Badge key={s} variant="secondary" className="px-3 py-1 font-normal">{s}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid sm:grid-cols-2 gap-6 pt-6 border-t">
                        {worker.certifications?.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 font-bold mb-3">
                              <Award className="h-5 w-5 text-primary" /> Certificaciones
                            </div>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                              {worker.certifications.map((c: string) => <li key={c} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />{c}</li>)}
                            </ul>
                          </div>
                        )}
                        {worker.languages?.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 font-bold mb-3">
                              <Languages className="h-5 w-5 text-primary" /> Idiomas
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {worker.languages.map((l: string) => <Badge key={l} variant="outline">{l}</Badge>)}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Payment methods */}
                      {worker.paymentMethods?.length > 0 && (
                        <div className="pt-4 border-t">
                          <h3 className="font-bold mb-3 flex items-center gap-2"><CreditCard className="h-5 w-5 text-primary" /> Métodos de pago aceptados</h3>
                          <div className="flex flex-wrap gap-2">
                            {worker.paymentMethods.map((pm: string) => (
                              <Badge key={pm} variant="outline" className="px-3 py-1.5 text-sm">
                                {PAYMENT_ICONS[pm] || '💳'} {pm}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </TabsContent>

                    {/* Gallery Tab */}
                    <TabsContent value="gallery" className="m-0 animate-in fade-in">
                      {worker.galleryImages?.length ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {worker.galleryImages.map((img: string, i: number) => (
                            <div key={i} className="aspect-square rounded-xl overflow-hidden bg-muted">
                              <img src={img} alt={`Trabajo ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12 text-muted-foreground">
                          <p className="mb-2">No hay imágenes de trabajos aún.</p>
                          <p className="text-sm">Este profesional aún no ha subido fotos de sus trabajos.</p>
                        </div>
                      )}
                    </TabsContent>

                    {/* Reviews Tab */}
                    <TabsContent value="reviews" className="m-0 animate-in fade-in space-y-6">
                      {/* Rating summary */}
                      {reviews.length > 0 && (
                        <div className="flex gap-6 p-5 bg-muted/30 rounded-xl mb-6">
                          <div className="text-center">
                            <div className="text-4xl font-black text-foreground">{avgRating.toFixed(1)}</div>
                            <div className="flex justify-center mb-1">
                              {[1,2,3,4,5].map(s => (
                                <Star key={s} className={`h-4 w-4 ${s <= Math.round(avgRating) ? 'text-yellow-500 fill-yellow-500' : 'text-muted'}`} />
                              ))}
                            </div>
                            <div className="text-xs text-muted-foreground">{reviews.length} reseñas</div>
                          </div>
                          <div className="flex-1 space-y-1">
                            {ratingCounts.map(({ star, count }) => (
                              <div key={star} className="flex items-center gap-2 text-xs">
                                <span className="w-4 text-right font-medium">{star}</span>
                                <Star className="h-3 w-3 text-yellow-500 fill-yellow-500 shrink-0" />
                                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-yellow-400 rounded-full transition-all"
                                    style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : '0%' }}
                                  />
                                </div>
                                <span className="w-4 text-muted-foreground">{count}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {reviews.length ? reviews.map((review: any) => (
                        <div key={review.id} className="pb-6 border-b last:border-0 last:pb-0">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={review.clientAvatarUrl || undefined} />
                                <AvatarFallback>{review.clientName?.[0] || 'U'}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-bold text-sm">{review.clientName}</p>
                                <p className="text-xs text-muted-foreground">{format(new Date(review.createdAt), "d 'de' MMMM, yyyy", { locale: es })}</p>
                              </div>
                            </div>
                            <div className="flex">
                              {[1,2,3,4,5].map(star => (
                                <Star key={star} className={`h-4 w-4 ${star <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted'}`} />
                              ))}
                            </div>
                          </div>
                          <Badge variant="outline" className="mb-2 text-xs">{review.serviceName}</Badge>
                          <p className="text-sm text-foreground">{review.comment}</p>

                          {review.workerReply && (
                            <div className="mt-4 bg-primary/5 p-4 rounded-lg ml-6 border-l-2 border-primary">
                              <p className="text-xs font-bold mb-1 flex items-center gap-1">
                                Respuesta de {worker.firstName} <ShieldCheck className="h-3 w-3 text-green-500" />
                              </p>
                              <p className="text-sm text-muted-foreground">{review.workerReply}</p>
                            </div>
                          )}
                        </div>
                      )) : (
                        <div className="text-center py-12 text-muted-foreground">
                          Aún no hay reseñas para este profesional.
                        </div>
                      )}
                    </TabsContent>
                  </div>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Right: Booking Sidebar */}
          <div className="md:col-span-1">
            <div className="sticky top-24 space-y-5">
              <Card className="border-border shadow-lg">
                <CardContent className="p-6">
                  <div className="mb-5">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Tarifa base desde</p>
                    <p className="text-4xl font-black">S/ {worker.priceFrom || '—'}</p>
                    <p className="text-xs text-muted-foreground mt-1">El precio final se acuerda con el profesional</p>
                  </div>

                  <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
                    <DialogTrigger asChild>
                      <Button size="lg" className="w-full mb-3 text-base font-bold py-5">
                        <Calendar className="mr-2 h-5 w-5" /> Reservar / Solicitar
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Solicitar servicio a {worker.firstName}</DialogTitle>
                        <DialogDescription>
                          Completa los datos y el profesional confirmará la disponibilidad.
                        </DialogDescription>
                      </DialogHeader>
                      {isAuthenticated ? (
                        <Form {...form}>
                          <form onSubmit={form.handleSubmit(onSubmitService)} className="space-y-4 pt-2">
                            <FormField control={form.control} name="description" render={({ field }) => (
                              <FormItem>
                                <FormLabel>¿Qué necesitas?</FormLabel>
                                <FormControl><Textarea placeholder="Describe detalladamente el problema o trabajo a realizar..." className="min-h-[100px]" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField control={form.control} name="address" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Dirección (calle y número)</FormLabel>
                                <FormControl><Input placeholder="Ej. Av. Larco 123, Apto 4B" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField control={form.control} name="district" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Distrito</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tu distrito" /></SelectTrigger></FormControl>
                                  <SelectContent>
                                    {LIMA_DISTRICTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField control={form.control} name="scheduledAt" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Fecha y hora preferida</FormLabel>
                                <FormControl><Input type="datetime-local" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <FormField control={form.control} name="budget" render={({ field }) => (
                              <FormItem>
                                <FormLabel>Presupuesto estimado (S/) — Opcional</FormLabel>
                                <FormControl><Input type="number" placeholder="Ej. 150" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )} />

                            <div className="bg-muted/50 rounded-xl p-3 text-xs text-muted-foreground">
                              💡 El profesional revisará tu solicitud y confirmará disponibilidad. El precio final se acuerda antes de iniciar el trabajo.
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                              <Button type="button" variant="outline" onClick={() => setRequestOpen(false)}>Cancelar</Button>
                              <Button type="submit" disabled={createService.isPending}>
                                {createService.isPending ? 'Enviando...' : '✅ Enviar solicitud'}
                              </Button>
                            </div>
                          </form>
                        </Form>
                      ) : (
                        <div className="py-8 text-center">
                          <p className="mb-4 text-muted-foreground">Debes iniciar sesión para solicitar un servicio.</p>
                          <Button asChild><Link href="/login">Iniciar Sesión</Link></Button>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>

                  {/* WhatsApp Contact */}
                  <a
                    href={`https://wa.me/51923073349?text=Hola%2C%20estoy%20interesado%20en%20el%20profesional%20${encodeURIComponent(worker.firstName + ' ' + worker.lastName)}%20de%20FIXYA`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-xl transition-colors text-sm mb-4"
                  >
                    <MessageCircle className="h-4 w-4" /> Contactar por WhatsApp
                  </a>

                  <div className="space-y-4 text-sm pt-2 border-t">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Clock className="h-5 w-5 text-primary shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">Horario</p>
                        <p className="text-xs">{worker.schedule || 'A convenir'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <MapPin className="h-5 w-5 text-primary shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">Zona de trabajo</p>
                        <p className="text-xs">{worker.district ? `${worker.district}, Lima` : `${worker.city} y alrededores`}</p>
                      </div>
                    </div>
                    {worker.paymentMethods?.length > 0 && (
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <CreditCard className="h-5 w-5 text-primary shrink-0" />
                        <div>
                          <p className="font-medium text-foreground">Pago</p>
                          <p className="text-xs">{worker.paymentMethods.map((pm: string) => `${PAYMENT_ICONS[pm] || ''} ${pm}`).join(' · ')}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Safety card */}
              <Card className="border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-950/20">
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <ShieldCheck className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-sm text-green-800 dark:text-green-300">Perfil Verificado</p>
                      <p className="text-xs text-green-700 dark:text-green-400 mt-0.5">
                        Este profesional pasó por revisión de DNI, antecedentes policiales/penales y verificación de experiencia.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
