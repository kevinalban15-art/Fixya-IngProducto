import { Layout } from '@/components/layout';
import { useAuth } from '@/hooks/use-auth';
import { useGetWorkerStats, useListServices, useUpdateAvailability, useGetMyWorkerProfile } from '@workspace/api-client-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link, useLocation } from 'wouter';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { LayoutDashboard, CheckCircle2, Star, Calendar, MessageSquare, FileText, Check, X, BellRing, MapPin, Trophy, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useQueryClient } from '@tanstack/react-query';
import { getListServicesQueryKey } from '@workspace/api-client-react';

export default function WorkerDashboard() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: isProfileLoading, refetch: refetchProfile } = useGetMyWorkerProfile({ query: { enabled: !!user && user.role === 'worker' } });
  const { data: stats } = useGetWorkerStats({ query: { enabled: !!user && user.role === 'worker' } });
  const { data: services, refetch: refetchServices } = useListServices({ role: 'worker' }, { query: { enabled: !!user && user.role === 'worker' } });

  const updateAvailability = useUpdateAvailability();

  useEffect(() => {
    if (!isAuthLoading) {
      if (!isAuthenticated) setLocation('/login');
      else if (user?.role !== 'worker') setLocation('/dashboard');
    }
  }, [user, isAuthenticated, isAuthLoading, setLocation]);

  const handleToggleAvailability = async (checked: boolean) => {
    try {
      await updateAvailability.mutateAsync({ data: { isAvailable: checked } });
      toast({ title: checked ? '🟢 Estás disponible' : '🔴 No disponible', description: 'Estado actualizado correctamente.' });
      refetchProfile();
    } catch {
      toast({ title: 'Error', description: 'No se pudo actualizar tu estado.', variant: 'destructive' });
    }
  };

  const handleUpdateStatus = async (serviceId: number, status: string) => {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/services/${serviceId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('fixya_token')}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast({ title: '✅ Estado actualizado' });
      refetchServices();
    } catch {
      toast({ title: 'Error al actualizar estado', variant: 'destructive' });
    }
  };

  if (isAuthLoading || !user || isProfileLoading) {
    return <Layout><div className="flex-1 flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div></Layout>;
  }

  const pendingRequests = services?.filter(s => s.status === 'pending') || [];
  const inProgressRequests = services?.filter(s => ['accepted', 'in_progress'].includes(s.status)) || [];
  const completedRequests = services?.filter(s => s.status === 'completed') || [];

  // Bonification logic: every 10 completed = S/50 reward
  const completedCount = stats?.completedServices || 0;
  const nextBonus = 10 - (completedCount % 10);
  const bonusEarned = Math.floor(completedCount / 10) * 50;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'accepted': return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400';
      case 'in_progress': return 'bg-primary/10 text-primary border-primary/20';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="bg-slate-900 text-white border-b border-slate-800 py-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.04]" />
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h1 className="text-3xl font-bold">Panel de Profesional</h1>
                {profile?.isVerified ? (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">✅ Verificado</Badge>
                ) : (
                  <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">⏳ En revisión</Badge>
                )}
              </div>
              <p className="text-slate-400">{profile?.specialty} · {profile?.district || 'Lima'}</p>
              {/* Bonification display */}
              <p className="text-sm text-amber-400 mt-1 flex items-center gap-1">
                <Trophy className="h-4 w-4" /> S/ {bonusEarned} ganados en bonos · {nextBonus} trabajos más para tu próximo bono de S/ 50
              </p>
            </div>

            <Card className="bg-slate-800/50 border-slate-700 w-full md:w-auto">
              <CardContent className="p-4 flex items-center justify-between gap-6">
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-1">Estado actual</p>
                  <p className="text-sm font-bold flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${profile?.isAvailable ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`} />
                    {profile?.isAvailable ? 'Disponible para trabajos' : 'No disponible'}
                  </p>
                </div>
                <Switch
                  checked={profile?.isAvailable}
                  onCheckedChange={handleToggleAvailability}
                  className="data-[state=checked]:bg-green-500"
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-56 shrink-0">
          <div className="sticky top-24 space-y-1">
            <Button variant="secondary" className="w-full justify-start" asChild>
              <Link href="/worker-dashboard"><LayoutDashboard className="mr-2 h-4 w-4" /> Resumen</Link>
            </Button>
            <Button variant="ghost" className="w-full justify-between" asChild>
              <Link href="/worker-dashboard">
                <div className="flex items-center"><FileText className="mr-2 h-4 w-4" /> Solicitudes</div>
                {pendingRequests.length > 0 && <Badge className="bg-primary ml-1">{pendingRequests.length}</Badge>}
              </Link>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <Link href="/messages"><MessageSquare className="mr-2 h-4 w-4" /> Mensajes</Link>
            </Button>
            <Button variant="ghost" className="w-full justify-start" asChild>
              <Link href="/premium"><Zap className="mr-2 h-4 w-4 text-yellow-500" /> Planes Premium</Link>
            </Button>
            {profile?.id && (
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link href={`/workers/${profile.id}`}><Star className="mr-2 h-4 w-4" /> Mi perfil público</Link>
              </Button>
            )}
          </div>
        </aside>

        <div className="flex-1 space-y-8">
          {/* Stats */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-5">
                <p className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> Completados</p>
                <div className="text-3xl font-bold">{stats?.completedServices || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">trabajos finalizados</p>
              </CardContent>
            </Card>
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-5">
                <p className="text-sm font-medium text-primary mb-2 flex items-center gap-1.5"><BellRing className="h-4 w-4" /> Nuevas</p>
                <div className="text-3xl font-bold text-primary">{stats?.pendingServices || 0}</div>
                <p className="text-xs text-primary/70 mt-1">esperando respuesta</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5"><Star className="h-4 w-4 text-yellow-500" /> Calificación</p>
                <div className="text-3xl font-bold">{stats?.rating > 0 ? stats.rating.toFixed(1) : '—'}</div>
                <p className="text-xs text-muted-foreground mt-1">{stats?.reviewCount || 0} reseñas</p>
              </CardContent>
            </Card>
            <Card className="bg-amber-50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-900/30">
              <CardContent className="p-5">
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-1.5"><Trophy className="h-4 w-4" /> Bonificaciones</p>
                <div className="text-3xl font-bold text-amber-700 dark:text-amber-400">S/ {bonusEarned}</div>
                <p className="text-xs text-amber-600/70 dark:text-amber-500/70 mt-1">ganados hasta hoy</p>
              </CardContent>
            </Card>
          </div>

          {/* Requests */}
          <Tabs defaultValue="pending">
            <TabsList className="mb-6">
              <TabsTrigger value="pending" className="gap-2">
                Pendientes {pendingRequests.length > 0 && <Badge className="bg-primary text-xs px-1.5 py-0">{pendingRequests.length}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="active">En curso ({inProgressRequests.length})</TabsTrigger>
              <TabsTrigger value="completed">Completados ({completedRequests.length})</TabsTrigger>
            </TabsList>

            {/* Pending - inDrive style */}
            <TabsContent value="pending" className="m-0">
              {!pendingRequests.length ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <p className="mb-2">No tienes solicitudes pendientes.</p>
                    <p className="text-sm">Asegúrate de tener tu estado como "Disponible" para recibir nuevas solicitudes.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map(req => (
                    <Card key={req.id} className="border-yellow-300/50 dark:border-yellow-900/30 overflow-hidden hover:shadow-md transition-all">
                      <div className="h-1 w-full bg-yellow-400" />
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-bold text-lg">{req.clientName}</h4>
                            <Badge variant="outline" className="text-xs mt-0.5">{req.categoryName}</Badge>
                          </div>
                          <span className="text-xs text-muted-foreground font-medium">{format(new Date(req.createdAt), "dd/MM/yyyy HH:mm")}</span>
                        </div>

                        <p className="text-sm text-foreground mb-4 leading-relaxed">{req.description}</p>

                        <div className="bg-muted/50 p-3 rounded-xl text-sm mb-4 space-y-1.5">
                          <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">{req.address}</span></div>
                          {req.scheduledAt && (
                            <div className="flex items-center gap-2 text-primary font-medium"><Calendar className="h-3.5 w-3.5 shrink-0" /> {format(new Date(req.scheduledAt), "dd/MM/yyyy 'a las' HH:mm", { locale: es })}</div>
                          )}
                        </div>

                        {req.price && (
                          <p className="text-sm font-semibold mb-3">Presupuesto cliente: <span className="text-primary">S/ {req.price}</span></p>
                        )}

                        <div className="flex gap-2">
                          <Button className="flex-1" onClick={() => handleUpdateStatus(req.id, 'accepted')}>
                            <Check className="mr-2 h-4 w-4" /> Aceptar
                          </Button>
                          <Button variant="outline" className="flex-none px-3" onClick={() => handleUpdateStatus(req.id, 'cancelled')}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* In progress */}
            <TabsContent value="active" className="m-0">
              {!inProgressRequests.length ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center text-muted-foreground">No tienes trabajos en curso.</CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {inProgressRequests.map(req => (
                    <Card key={req.id} className="overflow-hidden border-primary/20">
                      <div className="h-1 w-full bg-primary" />
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-lg">{req.clientName}</h4>
                          <Badge variant="outline" className={getStatusColor(req.status)}>
                            {req.status === 'accepted' ? 'Por iniciar' : 'En proceso'}
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground mb-3">{req.description}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <MapPin className="h-4 w-4 shrink-0" /> {req.address}
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-border">
                          <p className="font-bold">{req.price ? `S/ ${req.price}` : 'Precio a convenir'}</p>
                          <div className="flex gap-2">
                            {req.status === 'accepted' ? (
                              <Button size="sm" onClick={() => handleUpdateStatus(req.id, 'in_progress')}>Iniciar trabajo</Button>
                            ) : (
                              <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => handleUpdateStatus(req.id, 'completed')}>
                                <CheckCircle2 className="mr-1 h-4 w-4" /> Finalizar
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Completed */}
            <TabsContent value="completed" className="m-0">
              {!completedRequests.length ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center text-muted-foreground">No hay trabajos completados aún.</CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {completedRequests.map(req => (
                    <Card key={req.id} className="overflow-hidden opacity-80">
                      <CardContent className="p-4 flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold">{req.clientName}</h4>
                          <p className="text-sm text-muted-foreground">{format(new Date(req.createdAt), "dd/MM/yyyy")}</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className={getStatusColor('completed')}>Completado ✓</Badge>
                          <p className="text-sm font-bold mt-1">{req.price ? `S/ ${req.price}` : '—'}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
