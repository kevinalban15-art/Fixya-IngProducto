import { Link } from 'wouter';
import { Facebook, Instagram, Linkedin, Youtube, MessageCircle, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="inline-block mb-3">
              <span className="text-2xl font-black text-white tracking-tight">FIXYA</span>
            </Link>
            <p className="text-sm font-semibold text-primary mb-1">Tu hogar, en las mejores manos.</p>
            <p className="text-slate-400 text-sm leading-relaxed mb-5">
              Conectamos a los limeños con los mejores profesionales del hogar. Verificados, calificados y listos para ayudarte hoy mismo.
            </p>
            <div className="space-y-2 text-sm text-slate-400 mb-5">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                <span>Lima, Perú — todos los distritos</span>
              </div>
              <a href="https://wa.me/51923073349" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-green-400 transition-colors">
                <MessageCircle className="h-4 w-4 text-green-400 shrink-0" />
                <span>+51 923 073 349</span>
              </a>
              <a href="mailto:kevin.alban@unmsm.edu.pe" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <span>kevin.alban@unmsm.edu.pe</span>
              </a>
            </div>
            <div className="flex items-center gap-4">
              <a href="#" className="text-slate-500 hover:text-primary transition-colors"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="text-slate-500 hover:text-pink-400 transition-colors"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="text-slate-500 hover:text-primary transition-colors"><Linkedin className="h-5 w-5" /></a>
              <a href="#" className="text-slate-500 hover:text-red-400 transition-colors"><Youtube className="h-5 w-5" /></a>
            </div>
          </div>
          
          {/* Para Clientes */}
          <div>
            <h4 className="font-semibold text-white mb-4">Para Clientes</h4>
            <ul className="space-y-3">
              <li><Link href="/search" className="text-slate-400 hover:text-primary text-sm transition-colors">Buscar profesionales</Link></li>
              <li><Link href="/#how-it-works" className="text-slate-400 hover:text-primary text-sm transition-colors">¿Cómo funciona?</Link></li>
              <li><Link href="/#faq" className="text-slate-400 hover:text-primary text-sm transition-colors">Preguntas frecuentes</Link></li>
              <li><Link href="/login" className="text-slate-400 hover:text-primary text-sm transition-colors">Iniciar sesión</Link></li>
              <li><Link href="/register" className="text-slate-400 hover:text-primary text-sm transition-colors">Crear cuenta</Link></li>
            </ul>
          </div>
          
          {/* Para Profesionales */}
          <div>
            <h4 className="font-semibold text-white mb-4">Para Profesionales</h4>
            <ul className="space-y-3">
              <li><Link href="/register-worker" className="text-slate-400 hover:text-primary text-sm transition-colors">Únete como profesional</Link></li>
              <li><Link href="/premium" className="text-slate-400 hover:text-yellow-400 text-sm transition-colors flex items-center gap-1">
                ⭐ Planes Premium
              </Link></li>
              <li><Link href="/#benefits" className="text-slate-400 hover:text-primary text-sm transition-colors">Beneficios</Link></li>
              <li><Link href="/login" className="text-slate-400 hover:text-primary text-sm transition-colors">Portal de profesionales</Link></li>
            </ul>
          </div>
          
          {/* Soporte */}
          <div>
            <h4 className="font-semibold text-white mb-4">Soporte & Empresa</h4>
            <ul className="space-y-3">
              <li>
                <a href="https://wa.me/51923073349" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-green-400 text-sm transition-colors flex items-center gap-1">
                  <MessageCircle className="h-4 w-4" /> WhatsApp Soporte
                </a>
              </li>
              <li><Link href="/support" className="text-slate-400 hover:text-primary text-sm transition-colors">Centro de ayuda / Bot</Link></li>
              <li><Link href="/#faq" className="text-slate-400 hover:text-primary text-sm transition-colors">FAQ</Link></li>
              <li><Link href="/#about" className="text-slate-400 hover:text-primary text-sm transition-colors">Quiénes somos</Link></li>
              <li><a href="#" className="text-slate-400 hover:text-primary text-sm transition-colors">Términos y condiciones</a></li>
              <li><a href="#" className="text-slate-400 hover:text-primary text-sm transition-colors">Política de privacidad</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            &copy; {year} FIXYA. Todos los derechos reservados. Hecho con ❤️ en Lima, Perú.
          </p>
          <div className="flex items-center gap-2">
            <a 
              href="https://wa.me/51923073349?text=Hola%20FIXYA%2C%20necesito%20ayuda" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Contactar soporte
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
