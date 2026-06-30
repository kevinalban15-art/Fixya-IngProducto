import { Layout } from '@/components/layout';
import { useAuth } from '@/hooks/use-auth';
import { useListServices, useListFavorites, useUpdateProfile } from '@workspace/api-client-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useLocation } from 'wouter';
import { Clock, CheckCircle2, XCircle, AlertCircle, Heart, MapPin, MessageSquare, ChevronRight, LayoutDashboard, Settings, User as UserIcon, Search } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

const profileSchema = z.object({
  firstName: z.string().min(2, 'Al menos 2 caracteres'),
  lastName: z.string().min(2, 'Al menos 2 caracteres'),
  phone: z.string().optional(),
  city: z.string().optional(),
  avatarUrl: z.string().url('URL inválida').optional().or(z.literal('')),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function Dashboard() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: services, isLoading: isServicesLoading } = useListServices({ role: 'client' }, { query: { enabled: !!user } });
  const { data: favorites, isLoading: isFavoritesLoading } = useListFavorites({ query: { enabled: !!user } });
  const updateProfile = useUpdateProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: '', lastName: '', phone: '', city: '', avatarUrl: '' }
  });

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) setLocation('/login');
    if (user && user.role !== 'client') setLocation(user.role === 'admin' ? '/admin' : '/worker-dashboard');
    if (user) {
      form.reset({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone || '',
        city: user.city || '',
        avatarUrl: user.avatarUrl || '',
      });
    }
  }, [user, isAuthenticated, isAuthLoading, setLocation, form]);

  const onSubmitProfile = async (data: ProfileFormValues) => {
    try {
      await updateProfile.mutateAsync({ data: { ...data, avatarUrl: data.avatarUrl || undefined } });
      toast({ title: '✅ Perfil actualizado', description: 'Tus datos han sido guardados.' });
    } catch {
      toast({ title: 'Error', description: 'No se pudo actualizar tu perfil.', variant: 'destructive' });
    }
  };

  if (isAuthLoading || !user) {
    return <Layout><div className="flex-1 flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div></Layout>;
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; color: string; icon: any }> = {
      pending:     { label: 'Pendiente',   color: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400', icon: AlertCircle },
      accepted:    { label: 'Aceptado',    color: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400', icon: CheckCircle2 },
      in_progress: { label: 'En proceso',  color: 'bg-primary/10 text-primary border-primary/20', icon: Clock },
      completed:   { label: 'Completado',  color: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle2 },
      cancelled:   { label: 'Cancelado',   color: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400', icon: XCircle },
    };
    const s = map[status] || map.pending;
    return (
      <Badge variant="outline" className={`flex items-center gap-1 font-medium ${s.color}`}>
        <s.icon className="h-3 w-3" /> {s.label}
      </Badge>
    );
  };

  const activeCount = services?.filter(s => ['pending', 'accepted', 'in_progress'].includes(s.status)).length || 0;
  const completedCount = services?.filter(s => s.status === 'completed').length || 0;

  return (
    <Layout>
      <div className="bg-slate-50 dark:bg-slate-900/20 border-b border-border py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center gap-6">
            <Avatar className="h-20 w-20 border-4 border-background shadow-md">
              <AvatarImage src={user.avatarUrl || undefined} />
              <AvatarFallback className="text-2xl bg-primary text-primary-foreground font-bold">
                {user.firstName[0]}{user.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Hola, {user.firstName} 👋</h1>
              <p className="text-muted-foreground">Panel de cliente — gestiona tus solicitudes y profesionales favoritos</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-56 shrink-0">
          <div className="sticky top-24 space-y-1">
            <Button variant="secondary" className="w-full justify-start font-medium" asChild>
              <Link href="/dashboard"><LayoutDashboard className="mr-2 h-4 w-4" /> Inicio</Link>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <Link href="/search"><Search className="mr-2 h-4 w-4" /> Buscar profesional</Link>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <Link href="/favorites"><Heart className="mr-2 h-4 w-4" /> Favoritos</Link>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <Link href="/messages"><MessageSquare className="mr-2 h-4 w-4" /> Mensajes</Link>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <Link href="/support"><Settings className="mr-2 h-4 w-4" /> Soporte</Link>
            </Button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="mb-8 w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-8">
              <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-4 h-auto">Resumen</TabsTrigger>
              <TabsTrigger value="requests" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-4 h-auto">Mis Solicitudes</TabsTrigger>
              <TabsTrigger value="profile" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-4 h-auto">Mi Perfil</TabsTrigger>
            </TabsList>

            {/* Overview */}
            <TabsContent value="overview" className="m-0 space-y-8 animate-in fade-in">
              <div className="grid sm:grid-cols-3 gap-5">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4" /> Activas</CardTitle>
                  </CardHeader>
                  <CardContent><div className="text-3xl font-bold">{activeCount}</div></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Completados</CardTitle>
                  </CardHeader>
                  <CardContent><div className="text-3xl font-bold">{completedCount}</div></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Heart className="h-4 w-4" /> Favoritos</CardTitle>
                  </CardHeader>
                  <CardContent><div className="text-3xl font-bold">{favorites?.length || 0}</div></CardContent>
                </Card>
              </div>

              {/* Recent */}
              <div>
                <h3 className="text-xl font-bold mb-4">Actividad Reciente</h3>
                {isServicesLoading ? (
                  <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-28 bg-muted animate-pulse rounded-xl" />)}</div>
                ) : !services?.length ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <p className="mb-4">No tienes solicitudes aún. ¡Encuentra un profesional!</p>
                      <Button asChild><Link href="/search">Buscar profesionales</Link></Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {services.slice(0, 5).map(service => (
                      <Card key={service.id} className="hover:shadow-md transition-all">
                        <div className="flex flex-col sm:flex-row">
                          <div className="p-5 flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-bold">{service.categoryName}</h4>
                                <p className="text-sm text-muted-foreground line-clamp-1">{service.description}</p>
                              </div>
                              {getStatusBadge(service.status)}
                            </div>
                            <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><UserIcon className="h-3.5 w-3.5" /> {service.workerName}</span>
                              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {service.address}</span>
                              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {format(new Date(service.createdAt), "d MMM, yyyy", { locale: es })}</span>
                            </div>
                          </div>
                          <div className="bg-muted/30 sm:w-40 p-5 flex flex-col justify-center border-t sm:border-t-0 sm:border-l border-border text-center">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Precio</p>
                            <p className="text-2xl font-black">{service.price ? `S/ ${service.price}` : 'A convenir'}</p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Requests */}
            <TabsContent value="requests" className="m-0 space-y-6 animate-in fade-in">
              <Tabs defaultValue="all">
                <TabsList className="mb-6">
                  <TabsTrigger value="all">Todas</TabsTrigger>
                  <TabsTrigger value="active">Activas</TabsTrigger>
                  <TabsTrigger value="completed">Completadas</TabsTrigger>
                </TabsList>
                {['all', 'active', 'completed'].map(tab => {
                  const filtered = services?.filter(s => {
                    if (tab === 'all') return true;
                    if (tab === 'active') return ['pending', 'accepted', 'in_progress'].includes(s.status);
                    return s.status === 'completed';
                  }) || [];
                  return (
                    <TabsContent key={tab} value={tab} className="space-y-4">
                      {!filtered.length ? (
                        <div className="text-center py-12 text-muted-foreground">No hay solicitudes en esta categoría.</div>
                      ) : filtered.map(service => (
                        <Card key={service.id} className="overflow-hidden">
                          <CardContent className="p-5">
                            <div className="flex flex-col md:flex-row gap-4 justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="font-bold">{service.categoryName}</h4>
                                  {getStatusBadge(service.status)}
                                </div>
                                <p className="text-muted-foreground text-sm mb-4">{service.description}</p>
                                <div className="grid grid-cols-2 gap-3 text-sm border-t pt-3">
                                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Profesional</p><p className="font-medium">{service.workerName}</p></div>
                                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Dirección</p><p className="font-medium">{service.address}</p></div>
                                  <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Solicitado</p><p className="font-medium">{format(new Date(service.createdAt), "dd/MM/yyyy HH:mm")}</p></div>
                                  {service.scheduledAt && (
                                    <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Programado</p><p className="font-medium text-primary">{format(new Date(service.scheduledAt), "dd/MM/yyyy HH:mm")}</p></div>
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-col justify-between items-end gap-3 border-t md:border-t-0 md:border-l pl-0 md:pl-5 pt-3 md:pt-0">
                                <div className="text-right">
                                  <p className="text-xs text-muted-foreground mb-1">Precio</p>
                                  <p className="text-2xl font-bold">{service.price ? `S/ ${service.price}` : 'A convenir'}</p>
                                </div>
                                <Button size="sm" asChild><Link href={`/workers/${service.workerId}`}>Ver profesional</Link></Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </TabsContent>
                  );
                })}
              </Tabs>
            </TabsContent>

            {/* Profile */}
            <TabsContent value="profile" className="m-0 animate-in fade-in">
              <Card>
                <CardHeader>
                  <CardTitle>Información Personal</CardTitle>
                  <CardDescription>Actualiza tus datos de perfil.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmitProfile)} className="space-y-5 max-w-xl">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="firstName" render={({ field }) => (
                          <FormItem><FormLabel>Nombre</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="lastName" render={({ field }) => (
                          <FormItem><FormLabel>Apellido</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="phone" render={({ field }) => (
                          <FormItem><FormLabel>Teléfono</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="city" render={({ field }) => (
                          <FormItem><FormLabel>Ciudad</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      </div>
                      <FormField control={form.control} name="avatarUrl" render={({ field }) => (
                        <FormItem>
                          <FormLabel>URL de foto de perfil</FormLabel>
                          <FormControl><Input placeholder="https://..." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <div className="pt-2">
                        <Button type="submit" disabled={updateProfile.isPending}>
                          {updateProfile.isPending ? 'Guardando...' : 'Guardar Cambios'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {/* Password change card */}
              <Card className="mt-5 border-dashed">
                <CardHeader>
                  <CardTitle className="text-base">Cambiar contraseña</CardTitle>
                  <CardDescription>Para cambiar tu contraseña contáctanos por WhatsApp.</CardDescription>
                </CardHeader>
                <CardContent>
                  <a
                    href="https://wa.me/51923073349?text=Hola%2C%20quiero%20cambiar%20mi%20contrase%C3%B1a%20de%20FIXYA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm"
                  >
                    <MessageSquare className="h-4 w-4" /> Solicitar cambio por WhatsApp
                  </a>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
