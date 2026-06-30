import { Layout } from '@/components/layout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useListWorkers, useListCategories } from '@workspace/api-client-react';
import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, MapPin, Clock, Search, Filter, ShieldCheck, Heart, SlidersHorizontal, Zap, CheckCircle2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAddFavorite, useRemoveFavorite } from '@workspace/api-client-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

export default function SearchPage() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);

  const [mode, setMode] = useState<'all' | 'available'>(searchParams.get('availableNow') === 'true' ? 'available' : 'all');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [district, setDistrict] = useState(searchParams.get('district') || 'all');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [minRating, setMinRating] = useState(Number(searchParams.get('minRating')) || 0);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const { data: categories } = useListCategories();
  const addFavMutation = useAddFavorite();
  const removeFavMutation = useRemoveFavorite();
  const { toast } = useToast();

  const queryParams = {
    ...(category !== 'all' && { category }),
    ...(district !== 'all' && { district }),
    ...(search && { search }),
    ...(minRating > 0 && { minRating }),
    ...(verifiedOnly && { verified: true }),
    ...(mode === 'available' && { availableNow: true }),
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
    limit: 20,
  };

  const { data, isLoading } = useListWorkers(queryParams);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (district !== 'all') params.set('district', district);
    if (search) params.set('search', search);
    if (minRating > 0) params.set('minRating', minRating.toString());
    if (mode === 'available') params.set('availableNow', 'true');
    const currentQueryString = window.location.search;
    const newQueryString = params.toString() ? `?${params.toString()}` : '';
    if (currentQueryString !== newQueryString) {
      setLocation(`/search${newQueryString}`, { replace: true });
    }
  }, [category, district, search, minRating, verifiedOnly, mode, setLocation]);

  const toggleFavorite = async (workerId: number, isFavorited: boolean) => {
    try {
      if (isFavorited) {
        await removeFavMutation.mutateAsync({ data: { workerId } });
        toast({ title: 'Removido de favoritos' });
      } else {
        await addFavMutation.mutateAsync({ data: { workerId } });
        toast({ title: '❤️ Añadido a favoritos' });
      }
    } catch (e: any) {
      if (e?.status === 401) {
        toast({ title: 'Inicia sesión', description: 'Debes iniciar sesión para guardar favoritos', variant: 'destructive' });
        setLocation('/login');
      }
    }
  };

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold mb-3">Categoría</h3>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger><SelectValue placeholder="Todas las categorías" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {categories?.map(cat => (
              <SelectItem key={cat.id} value={cat.slug || cat.name.toLowerCase()}>{cat.icon} {cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3">Distrito de Lima</h3>
        <Select value={district} onValueChange={setDistrict}>
          <SelectTrigger><SelectValue placeholder="Todos los distritos" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los distritos</SelectItem>
            {LIMA_DISTRICTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3">Precio base (S/)</h3>
        <Slider
          defaultValue={[0, 1000]}
          max={1000}
          step={50}
          value={priceRange}
          onValueChange={setPriceRange}
          className="mb-2"
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>S/ {priceRange[0]}</span>
          <span>S/ {priceRange[1] === 1000 ? '1000+' : priceRange[1]}</span>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-3">Calificación mínima</h3>
        <Select value={minRating.toString()} onValueChange={(v) => setMinRating(Number(v))}>
          <SelectTrigger><SelectValue placeholder="Cualquier calificación" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Cualquier calificación</SelectItem>
            <SelectItem value="4.5">4.5+ ⭐⭐⭐⭐⭐</SelectItem>
            <SelectItem value="4.0">4.0+ ⭐⭐⭐⭐</SelectItem>
            <SelectItem value="3.0">3.0+ ⭐⭐⭐</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Opciones</h3>
        <div className="flex items-center space-x-2">
          <Checkbox id="verified" checked={verifiedOnly} onCheckedChange={(c) => setVerifiedOnly(c as boolean)} />
          <label htmlFor="verified" className="text-sm font-medium flex items-center gap-1.5">
            Solo verificados <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
          </label>
        </div>
      </div>

      <Button variant="outline" className="w-full" onClick={() => {
        setCategory('all'); setDistrict('all'); setSearch('');
        setMinRating(0); setPriceRange([0, 1000]); setVerifiedOnly(false); setMode('all');
      }}>
        Limpiar Filtros
      </Button>
    </div>
  );

  // Sort workers by rating descending (highest first)
  const sortedWorkers = [...(data?.workers || [])].sort((a, b) => (b.rating || 0) - (a.rating || 0));

  return (
    <Layout>
      <div className="bg-slate-50 dark:bg-slate-900/20 border-b border-border py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">Encuentra Profesionales en Lima</h1>
          <p className="text-muted-foreground mb-6">Ordenados por calificación — los mejores primero</p>

          {/* Mode Toggle */}
          <Tabs value={mode} onValueChange={(v) => setMode(v as any)} className="mb-4">
            <TabsList>
              <TabsTrigger value="all" className="gap-2">
                <Search className="h-4 w-4" /> Buscar profesional
              </TabsTrigger>
              <TabsTrigger value="available" className="gap-2">
                <Zap className="h-4 w-4 text-green-500" /> Disponibles ahora
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="¿Qué servicio buscas? Ej. Reparar fuga de agua..."
                className="pl-10 h-12 text-base bg-background"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="md:w-56">
              <Select value={district} onValueChange={setDistrict}>
                <SelectTrigger className="h-12 bg-background">
                  <MapPin className="h-4 w-4 mr-2 text-muted-foreground shrink-0" />
                  <SelectValue placeholder="Distrito de Lima" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los distritos</SelectItem>
                  {LIMA_DISTRICTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-12 md:hidden">
                  <SlidersHorizontal className="h-5 w-5 mr-2" /> Filtros
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader className="mb-6"><SheetTitle>Filtros</SheetTitle></SheetHeader>
                <FilterSidebar />
              </SheetContent>
            </Sheet>
          </div>

          {mode === 'available' && (
            <div className="mt-3 flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Mostrando profesionales disponibles ahora mismo
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-24 bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-2 font-bold text-lg mb-6 pb-4 border-b">
              <Filter className="h-5 w-5" /> Filtros
            </div>
            <FilterSidebar />
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">
              {isLoading ? 'Buscando...' : `${data?.total || 0} profesionales encontrados`}
            </h2>
            <span className="text-sm text-muted-foreground hidden sm:block">Ordenado por: ⭐ Calificación</span>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-14 w-14 bg-muted rounded-full mb-4" />
                    <div className="h-5 bg-muted rounded w-3/4 mb-2" />
                    <div className="h-4 bg-muted rounded w-1/2 mb-4" />
                    <div className="h-4 bg-muted rounded w-full mb-6" />
                    <div className="h-10 bg-muted rounded w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : sortedWorkers.length === 0 ? (
            <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-40" />
              <h3 className="text-xl font-bold mb-2">No se encontraron resultados</h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">Prueba cambiando los filtros o eligiendo un distrito diferente.</p>
              <Button variant="outline" onClick={() => { setCategory('all'); setDistrict('all'); setSearch(''); setMode('all'); }}>
                Ver todos los profesionales
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {sortedWorkers.map((worker) => (
                <Card key={worker.id} className="overflow-hidden hover:border-primary/40 transition-colors group hover:shadow-md">
                  <CardContent className="p-0">
                    <div className="p-5 relative">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-3 top-3 rounded-full h-8 w-8"
                        onClick={() => toggleFavorite(worker.id, worker.isFavorited)}
                      >
                        <Heart className={`h-4 w-4 ${worker.isFavorited ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
                      </Button>

                      {/* Available badge */}
                      {worker.isAvailable && (
                        <div className="absolute left-3 top-3">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Disponible
                          </span>
                        </div>
                      )}

                      <div className="flex gap-3 mb-4 mt-4">
                        <Avatar className="h-14 w-14 border-2 border-primary/10 shrink-0">
                          <AvatarImage src={worker.avatarUrl || undefined} />
                          <AvatarFallback className="bg-primary/5 text-primary text-lg">
                            {worker.firstName[0]}{worker.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-bold text-base leading-tight truncate">{worker.firstName} {worker.lastName}</h3>
                            {worker.isVerified && <ShieldCheck className="h-4 w-4 text-green-500 shrink-0" />}
                          </div>
                          <p className="text-xs font-medium text-primary line-clamp-1">{worker.specialty}</p>
                          <div className="flex items-center gap-1 mt-1">
                            {worker.rating > 0 ? (
                              <>
                                <div className="flex">
                                  {[1,2,3,4,5].map(s => (
                                    <Star key={s} className={`h-3 w-3 ${s <= Math.round(worker.rating) ? 'text-yellow-500 fill-yellow-500' : 'text-muted'}`} />
                                  ))}
                                </div>
                                <span className="text-xs font-semibold text-yellow-600">{worker.rating.toFixed(1)}</span>
                                <span className="text-xs text-muted-foreground">({worker.reviewCount})</span>
                              </>
                            ) : (
                              <span className="text-xs text-muted-foreground">Nuevo</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-muted-foreground mb-4">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                          <span className="truncate">{worker.district ? `${worker.district}, Lima` : worker.city}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-500" />
                            {worker.experienceYears} años exp.
                          </span>
                          <span className="font-bold text-foreground text-sm">
                            Desde S/ {worker.priceFrom || '—'}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button className="w-full flex-1 text-sm" asChild>
                          <Link href={`/workers/${worker.id}`}>Ver Perfil</Link>
                        </Button>
                        <Button variant="outline" size="sm" className="shrink-0 px-3" asChild>
                          <a href={`https://wa.me/51923073349?text=Hola%2C%20me%20interesa%20contactar%20al%20profesional%20ID${worker.id}`} target="_blank" rel="noopener noreferrer" title="Contactar soporte">
                            💬
                          </a>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
