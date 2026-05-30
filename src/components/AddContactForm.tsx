import React, { useState } from 'react';
import { User, Mail, Plus, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AddContactFormProps {
  onAddContact: (name: string, email: string) => Promise<boolean>;
}

export default function AddContactForm({ onAddContact }: AddContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Por favor, preencha todos os campos.');
      return;
    }
    
    // Quick email check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Por favor, insira um e-mail válido.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    setSuccess(false);

    try {
      const added = await onAddContact(name, email);
      if (added) {
        setSuccess(true);
        setName('');
        setEmail('');
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError('Erro ao salvar contato.');
      }
    } catch (err: any) {
      setError(err?.message || 'Falha ao salvar no Firestore.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs" id="add-contact-form-container">
      <div className="mb-4">
        <h3 className="font-sans font-bold text-base tracking-tight text-slate-900">Novo Contato</h3>
        <p className="text-xs text-slate-500">Cadastre um contato personalizado com addDoc() diretamente no Firestore</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" id="form-add-contact">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
            Nome Completo
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <User size={16} />
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: João da Silva"
              disabled={isSubmitting}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 placeholder-slate-400 rounded-xl border border-slate-200/85 focus:border-slate-800 focus:ring-2 focus:ring-slate-100 outline-none transition-all text-sm"
              id="input-contact-name"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">
            E-mail
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <Mail size={16} />
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ex: joao@email.com"
              disabled={isSubmitting}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 placeholder-slate-400 rounded-xl border border-slate-200/85 focus:border-slate-800 focus:ring-2 focus:ring-slate-100 outline-none transition-all text-sm"
              id="input-contact-email"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-medium border border-rose-100"
              id="form-error-alert"
            >
              {error}
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="p-3 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-semibold border border-emerald-100 flex items-center gap-2"
              id="form-success-alert"
            >
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-600 animate-ping" />
              Contato adicionado com sucesso! (Salvo no Firestore)
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#1a1a1a] hover:bg-black active:scale-[0.98] text-white font-semibold rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
          id="btn-submit-contact"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Gravando no Firestore...
            </>
          ) : (
            <>
              <Plus size={16} />
              Adicionar Contato (addDoc)
            </>
          )}
        </button>
      </form>
    </div>
  );
}
