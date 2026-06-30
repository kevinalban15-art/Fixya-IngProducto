import { Layout } from '@/components/layout';
import { useAuth } from '@/hooks/use-auth';
import { useListFavorites, useRemoveFavorite } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, Star, MapPin, Search } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

export default function Favorites() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: favorites, isLoading, refetch } = useListFavorites({ query: { enabled: !!user } });
  const removeFav = useRemoveFavorite();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      setLocation('/login');
    }
  }, [isAuthenticated, isAuthLoading, setLocation]);

  const handleRemove = async (workerId: number) => {
    try {
      await removeFav.mutateAsync({ data: { workerId } });
      toast({ title: 'Removido de favoritos' });
      refetch();
    } catch (e) {
      toast({ title: 'Error al remover', variant: 'destructive' });
    }
  };

  if (isAuthLoading || !user) {
    return <Layout><div className="flex-1 flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div></div></Layout>;
  }

  return (
    <Layout>
      <div className="bg-slate-50 dark:bg-slate-900/20 border-b border-border py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-center gap-3 mb-2">
            <Heart className="h-8 w-8 text-primary fill-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Mis Favoritos</h1>
          </div>
          <p className="text-muted-foreground">Los profesionales que has guardado para contactar después.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-5xl py-12">
        {isLoading ? (
           <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6 h-[250px]"></CardContent>
              </Card>
            ))}
          </div>
        ) : favorites?.length === 0 ? (
          <div className="text-center py-24 bg-muted/30 rounded-2xl border border-dashed border-border max-w-2xl mx-auto">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-6 opacity-30" />
            <h3 className="text-2xl font-bold mb-3">Aún no tienes favoritos</h3>
            <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">Guarda a los profesionales que más te interesen haciendo clic en el corazón en sus perfiles.</p>
            <Button size="lg" asChild><Link href="/search">Explorar Profesionales</Link></Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {favorites?.map((worker) => (
              <Card key={worker.id} className="overflow-hidden hover:border-primary/50 transition-colors group">
                <CardContent className="p-0">
                  <div className="p-6 relative">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute right-4 top-4 rounded-full bg-background/50 hover:bg-destructive/10"
                      onClick={() => handleRemove(worker.id)}
                    >
                      <Heart className="h-5 w-5 fill-destructive text-destructive hover:scale-110 transition-transform" />
                    </Button>
                    
                    <div className="flex flex-col items-center text-center mb-4 pt-4">
                      <Avatar className="h-20 w-20 border-2 border-primary/10 mb-4">
                        <AvatarImage src={worker.avatarUrl || undefined} />
                        <AvatarFallback className="bg-primary/5 text-primary text-xl font-bold">
                          {worker.firstName[0]}{worker.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <h3 className="font-bold text-lg leading-tight truncate w-full px-4">{worker.firstName} {worker.lastName}</h3>
                      <p className="text-sm font-medium text-primary mt-1">{worker.specialty}</p>
                    </div>

                    <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mb-6">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold text-foreground">{worker.rating > 0 ? worker.rating.toFixed(1) : 'Nuevo'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" /> 
                        <span className="truncate max-w-[100px]">{worker.city}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button className="w-full" asChild>
                        <Link href={`/workers/${worker.id}`}>Contactar</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
