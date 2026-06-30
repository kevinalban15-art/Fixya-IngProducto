import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageCircle, Phone, Mail, ChevronRight, Bot, User, Send } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

type Message = { from: 'bot' | 'user'; text: string };

const FAQS = [
  {
    q: '¿Cómo funciona FIXYA?',
    a: 'FIXYA conecta clientes limeños con profesionales del hogar verificados. Puedes buscar por servicio y distrito, ver calificaciones, reservar una cita y pagar directamente al profesional.',
  },
  {
    q: '¿Cómo pago el servicio?',
    a: 'Los pagos se acuerdan directamente con el profesional. Aceptamos Efectivo, Yape, Plin y Tarjeta de crédito/débito. Cada profesional indica los métodos que acepta en su perfil.',
  },
  {
    q: '¿Cómo verifican a los profesionales?',
    a: 'Verificamos DNI, antecedentes policiales y penales (no mayor a 3 meses), foto de equipos y experiencia declarada. El proceso toma entre 1 y 3 días hábiles.',
  },
  {
    q: '¿Solo trabajan en Lima?',
    a: 'Por ahora sí, cubrimos todos los distritos de Lima Metropolitana (27+ distritos). Pronto nos expandiremos a otras ciudades.',
  },
  {
    q: '¿Qué hago si hay un problema con el servicio?',
    a: 'Contáctanos por WhatsApp al +51 923 073 349 o escríbenos a kevin.alban@unmsm.edu.pe. Evaluamos cada caso y tomamos las medidas necesarias.',
  },
  {
    q: '¿Puedo cancelar mi solicitud?',
    a: 'Sí, puedes cancelar desde tu panel de usuario mientras el profesional no haya iniciado el trabajo. Si el profesional ya está en camino, coordina directamente con él.',
  },
  {
    q: '¿Cómo me registro como profesional?',
    a: 'Ve a "Únete como profesional" en el menú, completa los 3 pasos del formulario y envía tus documentos de verificación a kevin.alban@unmsm.edu.pe. Recibirás aprobación en 1-3 días.',
  },
  {
    q: '¿Cuánto cuesta registrarse como profesional?',
    a: 'El registro básico es completamente gratis. Tenemos planes Premium (S/49/mes) y Élite (S/99/mes) para mayor visibilidad y más solicitudes.',
  },
];

const BOT_GREETING = '¡Hola! 👋 Soy el asistente virtual de FIXYA. ¿En qué puedo ayudarte hoy?\n\nEscribe tu pregunta o elige una opción rápida:';

function findAnswer(input: string): string {
  const lower = input.toLowerCase();
  for (const faq of FAQS) {
    const keywords = faq.q.toLowerCase().split(' ').filter(w => w.length > 4);
    if (keywords.some(k => lower.includes(k))) {
      return faq.a;
    }
  }
  if (lower.includes('precio') || lower.includes('costo') || lower.includes('cobra')) {
    return 'Los precios los fija cada profesional. Verás el precio base desde S/ X en su perfil. El precio final se acuerda antes de iniciar el trabajo.';
  }
  if (lower.includes('hola') || lower.includes('buenos') || lower.includes('buenas')) {
    return '¡Hola! ¿En qué puedo ayudarte hoy? Pregúntame sobre pagos, verificación de profesionales, registro, o cualquier duda sobre FIXYA.';
  }
  return '🤔 No encontré una respuesta específica para eso. Permíteme conectarte con una persona de nuestro equipo.\n\n¿Deseas contactar soporte por WhatsApp ahora?';
}

export default function Support() {
  const [messages, setMessages] = useState<Message[]>([
    { from: 'bot', text: BOT_GREETING },
  ]);
  const [input, setInput] = useState('');
  const [showEscalate, setShowEscalate] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { from: 'user', text: text.trim() };
    const answer = findAnswer(text.trim());
    const botMsg: Message = { from: 'bot', text: answer };

    setMessages(prev => [...prev, userMsg, botMsg]);
    setInput('');

    // Show escalate option if bot doesn't know
    if (answer.includes('conectarte con una persona')) {
      setShowEscalate(true);
    }
  };

  return (
    <Layout>
      <div className="bg-slate-50 dark:bg-slate-900/20 border-b border-border py-12">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <div className="text-5xl mb-4">🤖</div>
          <h1 className="text-3xl font-bold mb-3">Centro de Ayuda</h1>
          <p className="text-muted-foreground text-lg">
            Usa el asistente virtual o contáctanos directamente. Estamos para ayudarte.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="grid md:grid-cols-3 gap-8">

          {/* Chatbot */}
          <div className="md:col-span-2">
            <Card className="border-border shadow-sm overflow-hidden">
              {/* Chat header */}
              <div className="flex items-center gap-3 p-4 bg-primary text-primary-foreground">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold">Asistente FIXYA</p>
                  <p className="text-xs text-primary-foreground/80 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> En línea
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="h-96 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-900/30">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.from === 'bot' && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-2 shrink-0 mt-1">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.from === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-white dark:bg-slate-800 border border-border text-foreground rounded-tl-sm shadow-sm'}`}>
                      {msg.text.split('\n').map((line, j) => <p key={j}>{line}</p>)}
                    </div>
                    {msg.from === 'user' && (
                      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center ml-2 shrink-0 mt-1">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                ))}

                {showEscalate && (
                  <div className="flex justify-start">
                    <div className="ml-10">
                      <a
                        href="https://wa.me/51923073349?text=Hola%2C%20necesito%20ayuda%20con%20FIXYA"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" /> Hablar con soporte
                      </a>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick questions */}
              <div className="p-3 border-t border-border bg-background overflow-x-auto">
                <div className="flex gap-2">
                  {['¿Cómo pago?', '¿Cómo me registro?', '¿Solo Lima?', '¿Cómo verifican?'].map(q => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="shrink-0 text-xs px-3 py-1.5 rounded-full border border-border bg-muted/50 hover:bg-primary/10 hover:border-primary/30 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input */}
              <div className="p-4 border-t border-border flex gap-2">
                <Input
                  placeholder="Escribe tu pregunta..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
                  className="flex-1"
                />
                <Button onClick={() => sendMessage(input)} size="icon">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </div>

          {/* Contact options */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Contacto directo</h2>

            <a
              href="https://wa.me/51923073349?text=Hola%2C%20necesito%20ayuda%20con%20FIXYA"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-4 rounded-xl border border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-950/20 hover:border-green-400 transition-colors group"
            >
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
                <MessageCircle className="h-6 w-6 text-green-500" />
              </div>
              <div className="flex-1">
                <p className="font-bold">WhatsApp</p>
                <p className="text-sm text-muted-foreground">+51 923 073 349</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-green-500 transition-colors" />
            </a>

            <a
              href="tel:+51923073349"
              className="flex items-center gap-4 p-4 rounded-xl border border-border bg-background hover:border-primary/30 transition-colors group"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-bold">Llamadas</p>
                <p className="text-sm text-muted-foreground">+51 923 073 349</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>

            <a
              href="mailto:kevin.alban@unmsm.edu.pe"
              className="flex items-center gap-4 p-4 rounded-xl border border-border bg-background hover:border-primary/30 transition-colors group"
            >
              <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                <Mail className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <div className="flex-1">
                <p className="font-bold">Email</p>
                <p className="text-sm text-muted-foreground break-all">kevin.alban@unmsm.edu.pe</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>

            <div className="p-4 rounded-xl bg-muted/50 border border-border text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Horario de atención</p>
              <p>Lunes a Sábado</p>
              <p>8:00 am — 8:00 pm</p>
            </div>

            {/* FAQ quick links */}
            <div className="border-t border-border pt-4">
              <h3 className="font-bold mb-3">Preguntas frecuentes</h3>
              <div className="space-y-2">
                {FAQS.slice(0, 5).map((faq, i) => (
                  <button
                    key={i}
                    onClick={() => {/* Could open FAQ */}}
                    className="w-full text-left text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                    {faq.q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
