import { MessageCircle } from 'lucide-react';
import { useState } from 'react';

export function WhatsAppButton() {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {showTooltip && (
        <div className="bg-white dark:bg-slate-800 border border-border shadow-xl rounded-2xl p-4 text-sm max-w-xs animate-in slide-in-from-bottom-2 fade-in duration-200">
          <p className="font-bold mb-1 text-foreground">¿Necesitas ayuda?</p>
          <p className="text-muted-foreground text-xs mb-3">Escríbenos directamente y te respondemos en minutos.</p>
          <a
            href="https://wa.me/51923073349?text=Hola%20FIXYA%2C%20necesito%20ayuda%20con..."
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center bg-green-500 hover:bg-green-600 text-white font-medium rounded-xl px-4 py-2 transition-colors text-sm"
          >
            Abrir WhatsApp
          </a>
        </div>
      )}
      <button
        onClick={() => setShowTooltip(v => !v)}
        className="w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
        aria-label="Soporte por WhatsApp"
      >
        <MessageCircle className="h-7 w-7" />
      </button>
    </div>
  );
}
