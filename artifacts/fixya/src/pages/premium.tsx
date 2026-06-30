import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Star, Zap, TrendingUp, ShieldCheck, MessageCircle } from 'lucide-react';
import { Link } from 'wouter';

const PLANS = [
  {
    name: 'Básico',
    emoji: '🔧',
    price: 'Gratis',
    period: 'siempre',
    badge: null,
    color: 'border-border',
    description: 'Empieza a recibir solicitudes sin costo.',
    features: [
      'Perfil público en FIXYA',
      'Recibe hasta 5 solicitudes/mes',
      'Chat con clientes',
      'Calificaciones y reseñas',
      'Apareces en búsquedas (orden estándar)',
    ],
    notIncluded: [
      'Aparece primero en resultados',
      'Insignia "Pro Verificado"',
      'Solicitudes ilimitadas',
      'Bonificaciones mensuales',
    ],
    cta: 'Registrarme gratis',
    ctaHref: '/register-worker',
    ctaVariant: 'outline' as const,
  },
  {
    name: 'Pro',
    emoji: '⭐',
    price: 'S/ 49',
    period: 'mes',
    badge: 'Más popular',
    color: 'border-primary ring-2 ring-primary/20',
    description: 'Para profesionales que quieren destacar y crecer.',
    features: [
      'Todo lo del plan Básico',
      'Prioridad en resultados de búsqueda',
      'Insignia "Pro Verificado" en perfil',
      'Solicitudes ilimitadas',
      'Estadísticas avanzadas del perfil',
      'Bonificación S/ 50 cada 10 trabajos',
      'Soporte prioritario',
    ],
    notIncluded: [
      'Insignia "Élite"',
      'Aparición en portada de FIXYA',
    ],
    cta: '🚀 Activar Plan Pro',
    ctaHref: 'https://wa.me/51923073349?text=Hola%2C%20quiero%20activar%20el%20Plan%20Pro%20de%20FIXYA',
    ctaVariant: 'default' as const,
  },
  {
    name: 'Élite',
    emoji: '👑',
    price: 'S/ 99',
    period: 'mes',
    badge: 'Máxima visibilidad',
    color: 'border-amber-400/50 ring-2 ring-amber-400/20 bg-amber-50/30 dark:bg-amber-950/10',
    description: 'El máximo nivel para profesionales que quieren dominar Lima.',
    features: [
      'Todo lo del plan Pro',
      'Posición #1 en tu categoría',
      'Insignia "Élite FIXYA" exclusiva',
      'Aparición en portada y destacados',
      'Bonificación S/ 100 cada 10 trabajos',
      'Perfil verificado con sello dorado',
      'Soporte 24/7 con línea dedicada',
      'Reportes mensuales de rendimiento',
    ],
    notIncluded: [],
    cta: '👑 Activar Plan Élite',
    ctaHref: 'https://wa.me/51923073349?text=Hola%2C%20quiero%20activar%20el%20Plan%20Elite%20de%20FIXYA',
    ctaVariant: 'outline' as const,
  },
];

export default function Premium() {
  return (
    <Layout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-amber-50 to-yellow-100 dark:from-amber-950/30 dark:to-yellow-950/20 border-b border-yellow-200/60 dark:border-yellow-900/30 py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="text-5xl mb-4">⭐</div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">Planes Premium FIXYA</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-6">
            Destaca entre los mejores profesionales de Lima. Los planes Premium te dan más visibilidad, más clientes y más ingresos.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm font-medium text-muted-foreground">
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-yellow-500" /> Apareces primero en búsquedas</span>
            <span className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-primary" /> Más solicitudes</span>
            <span className="flex items-center gap-1.5"><TrendingUp className="h-4 w-4 text-green-500" /> Mayores ingresos</span>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {PLANS.map((plan) => (
              <Card key={plan.name} className={`relative overflow-hidden ${plan.color} transition-all hover:shadow-xl`}>
                {plan.badge && (
                  <div className="absolute top-4 right-4">
                    <Badge className={plan.name === 'Élite' ? 'bg-amber-500 text-white' : 'bg-primary text-primary-foreground'}>
                      {plan.badge}
                    </Badge>
                  </div>
                )}
                <CardHeader className="pb-4">
                  <div className="text-4xl mb-3">{plan.emoji}</div>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-3">
                    <span className="text-4xl font-black">{plan.price}</span>
                    {plan.period !== 'siempre' && <span className="text-muted-foreground ml-1">/{plan.period}</span>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                    {plan.notIncluded.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm opacity-40">
                        <div className="h-4 w-4 rounded-full border border-muted-foreground/40 shrink-0 mt-0.5 flex items-center justify-center">
                          <span className="text-xs">✕</span>
                        </div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full mt-2 ${plan.name === 'Élite' ? 'bg-amber-500 hover:bg-amber-600 text-white border-0' : ''}`}
                    variant={plan.ctaVariant}
                    asChild
                  >
                    {plan.ctaHref.startsWith('http') ? (
                      <a href={plan.ctaHref} target="_blank" rel="noopener noreferrer">{plan.cta}</a>
                    ) : (
                      <Link href={plan.ctaHref}>{plan.cta}</Link>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Bonification section */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/20 border-y border-border">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">💰 Sistema de Bonificaciones</h2>
            <p className="text-muted-foreground text-lg">Gana más a medida que completas más trabajos</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { emoji: '🎁', title: 'Bono de Bienvenida', desc: 'Los primeros 50 profesionales registrados reciben 1 mes de Plan Pro gratis.', badge: 'Limitado' },
              { emoji: '💰', title: 'Bono por 10 trabajos', desc: 'Cada vez que completas 10 trabajos, recibes S/ 50 de bonificación (Plan Pro) o S/ 100 (Plan Élite).', badge: 'Automático' },
              { emoji: '⭐', title: 'Bono por calificación', desc: 'Mantén un promedio de 5 estrellas durante 3 meses consecutivos y recibe un mes gratis.', badge: 'Calidad' },
            ].map((b) => (
              <Card key={b.title} className="text-center border-border">
                <CardContent className="pt-8 pb-6">
                  <div className="text-4xl mb-4">{b.emoji}</div>
                  <Badge variant="secondary" className="mb-3">{b.badge}</Badge>
                  <h3 className="font-bold text-lg mb-2">{b.title}</h3>
                  <p className="text-sm text-muted-foreground">{b.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">¿Listo para subir de nivel?</h2>
          <p className="text-xl text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Activa tu plan por WhatsApp o regístrate gratis y actualiza cuando quieras.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="https://wa.me/51923073349?text=Hola%2C%20quiero%20información%20sobre%20los%20planes%20Premium%20de%20FIXYA"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold px-8 py-4 rounded-xl transition-colors text-lg"
            >
              <MessageCircle className="h-5 w-5" /> Activar por WhatsApp
            </a>
            <Button size="lg" variant="secondary" className="text-lg px-8 py-4 h-auto" asChild>
              <Link href="/register-worker">Empezar gratis</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
