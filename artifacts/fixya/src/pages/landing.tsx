import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Star, ShieldCheck, Clock, CheckCircle2, ChevronRight, Zap, TrendingUp, Award, Users, Phone, MessageCircle, Target, Heart } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useState } from 'react';
import { useListCategories, useListWorkers, useListFaqs } from '@workspace/api-client-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

const LIMA_DISTRICTS = [
  'Miraflores', 'San Isidro', 'Surco', 'La Molina', 'Barranco', 'Chorrillos',
  'San Borja', 'Lince', 'Jesús María', 'Magdalena', 'San Miguel', 'Pueblo Libre',
  'Breña', 'Rímac', 'El Agustino', 'La Victoria', 'Ate', 'Santa Anita',
  'Los Olivos', 'San Martín de Porres', 'Independencia', 'Comas', 'Carabayllo',
  'San Juan de Miraflores', 'Villa El Salvador', 'Villa María del Triunfo', 'Lurín',
];

export default function Landing() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [districtQuery, setDistrictQuery] = useState('');
  const [mode, setMode] = useState<'search' | 'available'>('search');

  const { data: categories } = useListCategories();
  const { data: workersRes } = useListWorkers({ limit: 4, verified: true });
  const { data: faqs } = useListFaqs();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (districtQuery) params.append('district', districtQuery);
    if (mode === 'available') params.append('availableNow', 'true');
    setLocation(`/search?${params.toString()}`);
  };

  const defaultCategories = [
    { name: 'Electricista', icon: '⚡', slug: 'electricista' },
    { name: 'Fontanero', icon: '🚰', slug: 'fontanero' },
    { name: 'Pintor', icon: '🎨', slug: 'pintor' },
    { name: 'Carpintero', icon: '🪚', slug: 'carpintero' },
    { name: 'Albañil', icon: '🧱', slug: 'albanil' },
    { name: 'Limpieza', icon: '🧹', slug: 'limpieza' },
    { name: 'Reparaciones', icon: '🛠️', slug: 'reparaciones' },
    { name: 'Aire Acond.', icon: '❄️', slug: 'aire-acondicionado' },
    { name: 'Cámaras', icon: '📷', slug: 'instalacion-camaras' },
    { name: 'Cerrajería', icon: '🚪', slug: 'cerrajeria' },
    { name: 'Jardinería', icon: '🌳', slug: 'jardineria' },
    { name: 'Mudanzas', icon: '📦', slug: 'mudanzas' },
    { name: 'Vidriería', icon: '🪟', slug: 'vidrieria' },
    { name: 'Lavado Auto', icon: '🚗', slug: 'lavado-autos' },
    { name: 'Cómputo', icon: '💻', slug: 'tecnico-computadoras' },
    { name: 'TV & Antenas', icon: '📺', slug: 'instalacion-tv' },
  ];

  const displayCategories = categories?.length ? categories : defaultCategories;

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-16 pb-24 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1600&q=80&auto=format&fit=crop"
            alt="profesionales del hogar"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900/95 to-blue-950/90" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            {/* Slogan badge */}
            <div className="inline-flex items-center gap-2 bg-primary/20 border border-primary/30 text-primary rounded-full px-4 py-1.5 text-sm font-semibold mb-6">
              <MapPin className="h-4 w-4" /> Solo en Lima, Perú — todos los distritos
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.1] mb-4">
              Tu hogar, en las
              <span className="text-primary"> mejores manos.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-2 font-medium">
              Electricistas, fontaneros, pintores, técnicos AC y más.
            </p>
            <p className="text-slate-400 mb-8 max-w-xl">
              Conectamos a los limeños con profesionales verificados cerca de tu hogar. Rápido, seguro y con las mejores calificaciones primero.
            </p>

            {/* Mode Toggle */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setMode('search')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${mode === 'search' ? 'bg-primary text-white shadow-lg' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
              >
                🔍 Buscar profesional
              </button>
              <button
                onClick={() => setMode('available')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${mode === 'available' ? 'bg-green-500 text-white shadow-lg' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
              >
                🟢 Ver disponibles ahora
              </button>
            </div>

            <form onSubmit={handleSearch} className="bg-white/10 backdrop-blur-sm border border-white/20 p-2 rounded-2xl flex flex-col sm:flex-row gap-2 mb-6">
              <div className="flex-1 flex items-center bg-white rounded-xl px-4 py-3 gap-3">
                <Search className="h-5 w-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder={mode === 'available' ? 'Categoría (opcional)...' : '¿Qué servicio necesitas?'}
                  className="bg-transparent border-none outline-none w-full text-slate-800 placeholder:text-slate-400 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex-1 flex items-center bg-white rounded-xl px-4 py-3 gap-3">
                <MapPin className="h-5 w-5 text-slate-400 shrink-0" />
                <select
                  className="bg-transparent border-none outline-none w-full text-slate-800 text-sm"
                  value={districtQuery}
                  onChange={(e) => setDistrictQuery(e.target.value)}
                >
                  <option value="">Todos los distritos</option>
                  {LIMA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <Button type="submit" size="lg" className={`rounded-xl h-auto py-3 px-8 text-base font-bold sm:w-auto w-full ${mode === 'available' ? 'bg-green-500 hover:bg-green-600' : ''}`}>
                {mode === 'available' ? 'Ver disponibles' : 'Buscar'}
              </Button>
            </form>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-400">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-green-400" /> Perfiles verificados</span>
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-yellow-400" /> Ordenados por calificación</span>
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-blue-400" /> Respuesta rápida</span>
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary" /> Cerca de tu hogar</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-border bg-background py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-x divide-border">
            {[
              { label: 'Profesionales activos', value: '+500', icon: '👷' },
              { label: 'Trabajos completados', value: '+1,500', icon: '✅' },
              { label: 'Calificación promedio', value: '4.9 ⭐', icon: '' },
              { label: 'Distritos en Lima', value: '27+', icon: '📍' },
            ].map((stat, i) => (
              <div key={i} className="text-center px-4">
                <p className="text-3xl font-black text-foreground mb-1">{stat.value}</p>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">¿Qué necesitas arreglar?</h2>
            <p className="text-muted-foreground">16 categorías de servicios disponibles en Lima</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
            {displayCategories.slice(0, 16).map((cat: any, i: number) => (
              <Link key={i} href={`/search?category=${cat.slug || cat.name.toLowerCase()}`}>
                <div className="bg-background hover:bg-primary/5 hover:border-primary/30 border border-border rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer group text-center h-full">
                  <span className="text-3xl group-hover:scale-110 transition-transform duration-300">{cat.icon || '🔧'}</span>
                  <span className="font-semibold text-xs leading-tight">{cat.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="secondary" className="mb-4 px-3 py-1">¿Cómo funciona?</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Dos formas de encontrar ayuda</h2>
            <p className="text-muted-foreground text-lg">Ya sea que busques un profesional en particular o quieras ver quién está disponible cerca de ti.</p>
          </div>

          {/* Two modes */}
          <div className="grid md:grid-cols-2 gap-8 mb-16 max-w-4xl mx-auto">
            <Card className="border-2 border-primary/20 bg-primary/5 hover:border-primary/50 transition-colors">
              <CardContent className="p-8">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                  <Search className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Buscar un profesional específico</h3>
                <p className="text-muted-foreground mb-6">Filtra por categoría, distrito y calificación. Revisa perfiles, lee reseñas y contacta directamente al profesional que más te convence.</p>
                <Button asChild className="w-full">
                  <Link href="/search">Explorar profesionales</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-500/20 bg-green-500/5 hover:border-green-500/50 transition-colors">
              <CardContent className="p-8">
                <div className="w-14 h-14 bg-green-500/10 rounded-2xl flex items-center justify-center mb-6">
                  <Zap className="h-7 w-7 text-green-500" />
                </div>
                <h3 className="text-xl font-bold mb-3">Ver disponibles ahora</h3>
                <p className="text-muted-foreground mb-6">Como en inDrive: publica lo que necesitas y ve quién está disponible cerca de ti en este momento para atenderte rápidamente.</p>
                <Button variant="outline" className="w-full border-green-500/30 hover:bg-green-500/10 text-green-700 dark:text-green-400" asChild>
                  <Link href="/search?availableNow=true">Ver disponibles</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Steps */}
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6 relative">
            <div className="hidden md:block absolute top-10 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-primary/30 via-primary/60 to-primary/30 -z-10" />
            {[
              { step: '01', title: 'Elige tu servicio', desc: 'Selecciona la categoría y el distrito de Lima donde necesitas ayuda.', icon: Search, color: 'text-primary bg-primary/10' },
              { step: '02', title: 'Compara profesionales', desc: 'Revisa calificaciones, reseñas y precios en Soles. Los mejor calificados aparecen primero.', icon: Star, color: 'text-yellow-500 bg-yellow-500/10' },
              { step: '03', title: 'Reserva y coordina', desc: 'Solicita el servicio, elige fecha y hora. El profesional viene a tu hogar.', icon: Clock, color: 'text-blue-500 bg-blue-500/10' },
              { step: '04', title: 'Califica y paga', desc: 'Paga en efectivo, Yape, Plin o tarjeta. Luego deja tu reseña para ayudar a la comunidad.', icon: CheckCircle2, color: 'text-green-500 bg-green-500/10' },
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-5 ${step.color} relative`}>
                  <step.icon className="h-9 w-9" />
                  <span className="absolute -top-2 -right-2 text-xs font-black text-white bg-primary rounded-full w-6 h-6 flex items-center justify-center shadow">{step.step}</span>
                </div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Lima Districts Map Visual */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/20 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="secondary" className="mb-4">📍 Cobertura en Lima</Badge>
              <h2 className="text-3xl font-bold mb-4">Cerca de ti, en tu distrito</h2>
              <p className="text-muted-foreground mb-6 text-lg">
                Cubrimos <strong>todos los distritos de Lima</strong>. Selecciona tu zona y te mostramos los profesionales más cercanos a tu hogar.
              </p>
              <div className="flex flex-wrap gap-2 mb-8">
                {LIMA_DISTRICTS.slice(0, 12).map(d => (
                  <Link key={d} href={`/search?district=${d}`}>
                    <Badge variant="outline" className="cursor-pointer hover:bg-primary/10 hover:border-primary/30 transition-colors py-1 px-3">{d}</Badge>
                  </Link>
                ))}
                <Link href="/search">
                  <Badge variant="outline" className="cursor-pointer hover:bg-primary/10 py-1 px-3">+15 más →</Badge>
                </Link>
              </div>
              <Button asChild size="lg">
                <Link href="/search">Ver profesionales cerca de mí</Link>
              </Button>
            </div>
            <div className="relative">
              <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=700&q=80&auto=format&fit=crop"
                  alt="Profesional electricista en Lima"
                  className="w-full h-64 object-cover"
                />
                <div className="p-5">
                  <div className="flex gap-3 items-start">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold">Encuentra profesionales cerca de ti</p>
                      <p className="text-sm text-muted-foreground">Filtra por tu distrito de Lima y ve quién puede ir a tu hogar hoy.</p>
                    </div>
                  </div>
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -left-4 top-8 bg-background border border-border rounded-2xl shadow-xl p-3 flex items-center gap-3">
                <span className="text-2xl">⚡</span>
                <div>
                  <p className="font-bold text-sm">Carlos R. — Miraflores</p>
                  <div className="flex text-yellow-400 text-xs">★★★★★ <span className="text-muted-foreground ml-1">disponible</span></div>
                </div>
              </div>
              <div className="absolute -right-4 bottom-20 bg-background border border-border rounded-2xl shadow-xl p-3 flex items-center gap-3">
                <span className="text-2xl">🚰</span>
                <div>
                  <p className="font-bold text-sm">María G. — San Isidro</p>
                  <div className="flex text-yellow-400 text-xs">★★★★★ <span className="text-muted-foreground ml-1">disponible</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Workers */}
      <section className="py-24 bg-slate-900 text-slate-50 dark:bg-slate-950">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-4">
            <div>
              <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">⭐ Mejor calificados</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Profesionales Destacados</h2>
              <p className="text-slate-400 max-w-xl">Los profesionales mejor calificados de Lima, ordenados por estrellas y listos para ayudarte.</p>
            </div>
            <Button variant="secondary" className="shrink-0" asChild>
              <Link href="/search">Ver todos <ChevronRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(workersRes?.workers?.length ? workersRes.workers : [
              { id: 1, firstName: 'Carlos', lastName: 'Ramírez', specialty: 'Electricista Certificado', city: 'Lima', district: 'Miraflores', rating: 4.9, reviewCount: 3, completedJobs: 145, isVerified: true, avatarUrl: 'https://randomuser.me/api/portraits/men/1.jpg' },
              { id: 2, firstName: 'María', lastName: 'García', specialty: 'Fontanero Experto', city: 'Lima', district: 'San Isidro', rating: 4.8, reviewCount: 3, completedJobs: 98, isVerified: true, avatarUrl: 'https://randomuser.me/api/portraits/women/2.jpg' },
              { id: 3, firstName: 'Juan', lastName: 'Pérez', specialty: 'Pintor Profesional', city: 'Miraflores', district: 'Centro', rating: 5.0, reviewCount: 3, completedJobs: 203, isVerified: true, avatarUrl: 'https://randomuser.me/api/portraits/men/3.jpg' },
              { id: 5, firstName: 'Roberto', lastName: 'Díaz', specialty: 'Técnico AC Certificado', city: 'Surco', district: 'Centro', rating: 5.0, reviewCount: 3, completedJobs: 312, isVerified: true, avatarUrl: 'https://randomuser.me/api/portraits/men/5.jpg' },
            ]).map((worker: any, i: number) => (
              <Card key={worker.id || i} className="bg-slate-800 border-slate-700 overflow-hidden text-slate-50 hover:border-primary/40 transition-colors group">
                <CardContent className="p-0">
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-4">
                      <Avatar className="h-14 w-14 border-2 border-slate-600">
                        <AvatarImage src={worker.avatarUrl} />
                        <AvatarFallback className="bg-slate-700 text-slate-300">
                          {worker.firstName ? `${worker.firstName[0]}${worker.lastName[0]}` : 'PF'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-right">
                        <div className="flex items-center gap-1 bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-lg text-sm font-bold">
                          <Star className="h-3.5 w-3.5 fill-yellow-400" />
                          {typeof worker.rating === 'number' ? worker.rating.toFixed(1) : worker.rating || '5.0'}
                        </div>
                        {worker.isVerified && (
                          <div className="flex items-center gap-1 text-green-400 text-xs mt-1">
                            <ShieldCheck className="h-3 w-3" /> Verificado
                          </div>
                        )}
                      </div>
                    </div>
                    <h3 className="font-bold text-base mb-1 truncate">{worker.firstName} {worker.lastName}</h3>
                    <p className="text-primary font-medium text-sm mb-3 truncate">{worker.specialty}</p>
                    <div className="space-y-1.5 text-xs text-slate-400 mb-5">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3" /> {worker.district || worker.city}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3 w-3 text-green-400" /> {worker.completedJobs || 0} trabajos
                      </div>
                      <div className="flex items-center gap-1.5 text-yellow-400/80">
                        <Star className="h-3 w-3" /> {worker.reviewCount || 0} reseñas
                      </div>
                    </div>
                    <Button className="w-full text-sm" variant="secondary" asChild>
                      <Link href={`/workers/${worker.id || 1}`}>Ver Perfil</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">¿Por qué FIXYA?</Badge>
            <h2 className="text-3xl md:text-4xl font-bold">Beneficios para todos</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-12">
            {/* Para Clientes */}
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-8 border border-border">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold">Para Clientes</h3>
              </div>
              <ul className="space-y-4">
                {[
                  { icon: '📍', text: 'Profesionales verificados en tu distrito de Lima' },
                  { icon: '⭐', text: 'Ordenados por estrellas: los mejores primero' },
                  { icon: '💳', text: 'Paga con efectivo, Yape, Plin o tarjeta' },
                  { icon: '📅', text: 'Reserva con fecha y hora que te convenga' },
                  { icon: '🛡️', text: 'Perfiles verificados con antecedentes revisados' },
                  { icon: '💬', text: 'Lee reseñas reales de otros clientes limeños' },
                ].map((item, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <span className="text-muted-foreground font-medium">{item.text}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-8 w-full sm:w-auto" asChild>
                <Link href="/search">Buscar un profesional ahora</Link>
              </Button>
            </div>

            {/* Para Trabajadores */}
            <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-2xl font-bold">Para Profesionales</h3>
              </div>
              <ul className="space-y-4">
                {[
                  { icon: '🚀', text: 'Encuentra nuevos casos mucho más rápido' },
                  { icon: '🌐', text: 'Date a conocer en toda Lima digitalmente' },
                  { icon: '📋', text: 'Construye tu currículum con calificaciones reales' },
                  { icon: '💰', text: 'Bonificación de S/50 por cada 10 trabajos completados' },
                  { icon: '🎁', text: 'Bono de bienvenida para los primeros registrados' },
                  { icon: '📊', text: 'Panel completo para gestionar solicitudes y agenda' },
                ].map((item, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <span className="text-muted-foreground font-medium">{item.text}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-8 w-full sm:w-auto" asChild>
                <Link href="/register-worker">Unirme como profesional</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* About / Mission Section */}
      <section id="about" className="py-24 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <img src="https://images.unsplash.com/photo-1504148455328-c376907d081c?w=1600&q=70&auto=format&fit=crop" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-slate-900/90" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-14">
              <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">Nuestra misión</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Qué buscamos lograr</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Target,
                  title: 'Nuestra misión',
                  text: 'Ser el puente de confianza entre los limeños y los mejores profesionales del hogar, haciendo cada contratación segura, rápida y transparente.',
                  color: 'text-primary bg-primary/10',
                },
                {
                  icon: Heart,
                  title: 'Qué buscamos',
                  text: 'Que cada familia limeña tenga acceso fácil a profesionales verificados y honrados, sin tener que depender del "boca a boca" o arriesgarse con desconocidos.',
                  color: 'text-red-400 bg-red-400/10',
                },
                {
                  icon: TrendingUp,
                  title: 'Qué queremos lograr',
                  text: 'Digitalizar y dignificar el trabajo de los profesionales del hogar en Lima, dándoles visibilidad, reputación y acceso a más clientes de manera constante.',
                  color: 'text-green-400 bg-green-400/10',
                },
              ].map((item, i) => (
                <div key={i} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${item.color}`}>
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Premium Plans Teaser */}
      <section className="py-20 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20 border-y border-yellow-200/50 dark:border-yellow-900/30">
        <div className="container mx-auto px-4 text-center">
          <div className="text-4xl mb-4">⭐</div>
          <h2 className="text-3xl font-bold mb-4">¿Eres un profesional? Sube al siguiente nivel</h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
            Con nuestros planes Premium apareces primero en los resultados, obtienes insignias de confianza y accedes a más solicitudes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-8" asChild>
              <Link href="/premium">Ver planes Premium</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/register-worker">Registrarme gratis</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 bg-slate-50 dark:bg-slate-900/20">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Preguntas Frecuentes</h2>
            <p className="text-muted-foreground">Todo lo que necesitas saber sobre FIXYA.</p>
          </div>
          <Accordion type="single" collapsible className="w-full bg-background rounded-2xl border border-border shadow-sm">
            {(faqs?.length ? faqs : [
              { id: 1, question: '¿Cómo funciona FIXYA?', answer: 'FIXYA conecta a personas que necesitan servicios del hogar en Lima con profesionales verificados de su distrito. Busca el servicio, compara profesionales por calificación, reserva y el profesional viene a tu hogar.' },
              { id: 2, question: '¿Cómo pago el servicio?', answer: 'Los pagos se acuerdan directamente con el profesional. Aceptamos efectivo, Yape, Plin y tarjetas de débito/crédito. Cada profesional indica en su perfil qué métodos acepta.' },
              { id: 3, question: '¿Cómo verifican a los profesionales?', answer: 'Revisamos identidad (DNI), antecedentes policiales y penales, fotos y experiencia antes de aprobar cada perfil. El proceso tarda entre 1 y 3 días hábiles.' },
              { id: 4, question: '¿Puedo reservar con anticipación?', answer: 'Sí. Al solicitar un servicio puedes elegir la fecha y hora que te convenga. El profesional confirmará la disponibilidad en ese horario.' },
              { id: 5, question: '¿Solo cubren Lima?', answer: 'Por ahora sí, cubrimos todos los distritos de Lima Metropolitana. Estamos trabajando para expandirnos próximamente.' },
              { id: 6, question: '¿Qué pasa si no estoy conforme?', answer: 'Puedes contactar a nuestro equipo de soporte por WhatsApp (+51 923 073 349) o correo. Evaluamos cada caso y tomamos las medidas correspondientes.' },
            ]).map((faq: any) => (
              <AccordionItem key={faq.id} value={`item-${faq.id}`} className="px-6">
                <AccordionTrigger className="text-left font-semibold py-5 hover:no-underline">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-8 text-center">
            <p className="text-muted-foreground mb-4">¿No encontraste lo que buscabas?</p>
            <a
              href="https://wa.me/51923073349?text=Hola%20FIXYA%2C%20tengo%20una%20pregunta..."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
              Escríbenos por WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Contact / Support */}
      <section id="contact" className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Contáctanos</h2>
            <p className="text-muted-foreground">Soporte disponible de Lunes a Sábado, 8am — 8pm</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            <a href="https://wa.me/51923073349" target="_blank" rel="noopener noreferrer"
              className="flex flex-col items-center gap-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 rounded-2xl p-6 hover:border-green-400 transition-colors text-center group">
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
                <MessageCircle className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="font-bold">WhatsApp</p>
                <p className="text-sm text-muted-foreground">+51 923 073 349</p>
              </div>
            </a>
            <a href="tel:+51923073349"
              className="flex flex-col items-center gap-3 bg-primary/5 border border-primary/20 rounded-2xl p-6 hover:border-primary/50 transition-colors text-center group">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-bold">Llamadas</p>
                <p className="text-sm text-muted-foreground">+51 923 073 349</p>
              </div>
            </a>
            <a href="mailto:kevin.alban@unmsm.edu.pe"
              className="flex flex-col items-center gap-3 bg-slate-50 dark:bg-slate-900/50 border border-border rounded-2xl p-6 hover:border-primary/30 transition-colors text-center group">
              <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                <MessageCircle className="h-6 w-6 text-slate-500 group-hover:text-primary transition-colors" />
              </div>
              <div>
                <p className="font-bold">Email</p>
                <p className="text-sm text-muted-foreground break-all">kevin.alban@unmsm.edu.pe</p>
              </div>
            </a>
          </div>
          <div className="mt-8 text-center">
            <p className="text-muted-foreground text-sm mb-4">También puedes usar nuestro asistente automatizado</p>
            <Button variant="outline" asChild>
              <Link href="/support">🤖 Abrir chatbot de ayuda</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-24 relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-black mb-5">¿Listo para resolver ese problema?</h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            Únete a cientos de limeños que ya confían en FIXYA para mantener sus hogares en perfectas condiciones.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" variant="secondary" className="font-bold text-lg px-8 py-6 h-auto" asChild>
              <Link href="/search">Buscar Profesional</Link>
            </Button>
            <Button size="lg" variant="outline" className="font-bold text-lg px-8 py-6 h-auto bg-transparent text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/10 hover:text-primary-foreground" asChild>
              <Link href="/register-worker">Soy Profesional</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
