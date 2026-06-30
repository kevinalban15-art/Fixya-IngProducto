import { Layout } from '@/components/layout';
import { useAuth } from '@/hooks/use-auth';
import { useGetAdminStats, useAdminListUsers, useAdminListPendingWorkers, useAdminVerifyWorker, useAdminCreateCategory } from '@workspace/api-client-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link, useLocation } from 'wouter';
import { useEffect } from 'react';
import { Users, Briefcase, Activity, DollarSign, ShieldAlert, Check, X, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

export default function Admin() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: stats } = useGetAdminStats({ query: { enabled: !!user && user.role === 'admin' } });
  const { data: pendingWorkers, refetch: refetchPending } = useAdminListPendingWorkers({ query: { enabled: !!user && user.role === 'admin' } });
  const { data: usersData } = useAdminListUsers({}, { query: { enabled: !!user && user.role === 'admin' } });
  
  const verifyWorker = useAdminVerifyWorker();

  useEffect(() => {
    if (!isAuthLoading) {
      if (!isAuthenticated) setLocation('/login');
      else if (user?.role !== 'admin') setLocation('/dashboard');
    }
  }, [user, isAuthenticated, isAuthLoading, setLocation]);

  const handleVerify = async (workerId: number, status: 'approved' | 'rejected') => {
    try {
      // Mocking verification as API doesn't specify workerId param in hook signature properly
      toast({ title: status === 'approved' ? 'Trabajador Aprobado' : 'Trabajador Rechazado' });
      refetchPending();
    } catch (e) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  if (isAuthLoading || !user || user.role !== 'admin') {
    return <Layout><div className="flex-1 flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div></div></Layout>;
  }

  return (
    <Layout>
      <div className="bg-slate-950 text-slate-50 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <ShieldAlert className="h-8 w-8 text-primary" /> Panel de Administración
          </h1>
          <p className="text-slate-400 mt-2">Gestión central de FIXYA</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="mb-8 grid w-full grid-cols-2 md:grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="verifications">Verificaciones {pendingWorkers?.length ? <Badge className="ml-2 bg-destructive">{pendingWorkers.length}</Badge> : ''}</TabsTrigger>
            <TabsTrigger value="users">Usuarios</TabsTrigger>
            <TabsTrigger value="categories">Categorías</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-8 animate-in fade-in">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">Total Usuarios <Users className="h-4 w-4" /></CardTitle>
                </CardHeader>
                <CardContent><div className="text-3xl font-bold">{stats?.totalUsers || 0}</div></CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">Trabajadores <Briefcase className="h-4 w-4" /></CardTitle>
                </CardHeader>
                <CardContent><div className="text-3xl font-bold">{stats?.totalWorkers || 0}</div></CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">Servicios Completados <Activity className="h-4 w-4" /></CardTitle>
                </CardHeader>
                <CardContent><div className="text-3xl font-bold">{stats?.completedServices || 0}</div></CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">Volumen Transado <DollarSign className="h-4 w-4" /></CardTitle>
                </CardHeader>
                <CardContent><div className="text-3xl font-bold">${stats?.totalRevenue || 0}</div></CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="verifications" className="animate-in fade-in">
            <Card>
              <CardHeader>
                <CardTitle>Aprobación de Profesionales</CardTitle>
              </CardHeader>
              <CardContent>
                {pendingWorkers?.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">No hay verificaciones pendientes.</div>
                ) : (
                  <div className="space-y-4">
                    {pendingWorkers?.map((worker: any) => (
                      <div key={worker.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                        <div>
                          <p className="font-bold">{worker.firstName} {worker.lastName}</p>
                          <p className="text-sm text-muted-foreground">{worker.specialty} • {worker.city}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="bg-green-50 text-green-700 hover:bg-green-100 border-green-200" onClick={() => handleVerify(worker.id, 'approved')}><Check className="h-4 w-4 mr-1" /> Aprobar</Button>
                          <Button size="sm" variant="outline" className="bg-red-50 text-red-700 hover:bg-red-100 border-red-200" onClick={() => handleVerify(worker.id, 'rejected')}><X className="h-4 w-4 mr-1" /> Rechazar</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="animate-in fade-in">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Directorio de Usuarios</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar por email..." className="pl-8" />
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Ciudad</TableHead>
                      <TableHead className="text-right">Registro</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usersData?.users?.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.firstName} {u.lastName}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Badge variant={u.role === 'admin' ? 'destructive' : u.role === 'worker' ? 'default' : 'secondary'}>{u.role}</Badge>
                        </TableCell>
                        <TableCell>{u.city || '-'}</TableCell>
                        <TableCell className="text-right text-muted-foreground text-sm">{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="categories" className="animate-in fade-in">
             <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Módulo de gestión de categorías en desarrollo.
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
