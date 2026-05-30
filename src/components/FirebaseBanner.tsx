import React from 'react';
import { db, isFirebaseConfigured } from '../firebase';
import { Wifi, WifiOff, Database, ShieldAlert, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface FirebaseBannerProps {
  useDemoFallback: boolean;
  onToggleFallback: () => void;
}

export default function FirebaseBanner({ useDemoFallback, onToggleFallback }: FirebaseBannerProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-3 rounded-2xl border transition-all duration-300"
      style={{
        backgroundColor: isFirebaseConfigured && !useDemoFallback ? '#f0fdf4' : '#fffbeb',
        borderColor: isFirebaseConfigured && !useDemoFallback ? '#bbf7d0' : '#fef3c7'
      }}
      id="firebase-status-banner"
    >
      <div className="flex items-start gap-2.5">
        <div className={`p-1.5 rounded-lg ${isFirebaseConfigured && !useDemoFallback ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
          {isFirebaseConfigured && !useDemoFallback ? (
            <Database size={16} />
          ) : (
            <ShieldAlert size={16} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-xs font-semibold text-gray-800 leading-none">
              {isFirebaseConfigured && !useDemoFallback 
                ? 'Conectado ao Firebase Live' 
                : 'Modo Simulador Local Ativo'}
            </h4>
            <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${isFirebaseConfigured && !useDemoFallback ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {isFirebaseConfigured && !useDemoFallback ? (
                <>
                  <Wifi size={10} className="animate-pulse" />
                  Live Firestore
                </>
              ) : (
                <>
                  <WifiOff size={10} />
                  Simulado
                </>
              )}
            </span>
          </div>

          <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">
            {isFirebaseConfigured && !useDemoFallback 
              ? 'Todas as gravações com addDoc() estão sendo enviadas em tempo real ao Firestore de forma segura!' 
              : 'O Firebase ainda está em configuração no AI Studio. Você pode usar o app completo de forma simulada (salvamento local) para testar os recursos imediatamente.'}
          </p>

          {!isFirebaseConfigured && (
            <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2 gap-2 text-[10px] text-gray-500">
              <span>Como ativar o Live Firestore?</span>
              <button 
                onClick={onToggleFallback}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-medium transition-colors cursor-pointer"
                id="btn-use-auth-mode"
              >
                <Sparkles size={11} />
                {useDemoFallback ? 'Simular Firestore' : 'Ver Instruções'}
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
