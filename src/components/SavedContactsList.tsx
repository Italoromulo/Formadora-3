import React, { useState } from 'react';
import { Contact } from '../types';
import { Trash2, ShieldAlert, Loader2, UserCheck, Calendar, Mail } from 'lucide-react';
import { motion } from 'motion/react';

interface SavedContactsListProps {
  contacts: Contact[];
  loading: boolean;
  onDeleteContact: (id: string) => Promise<boolean>;
  onClearAll?: () => void;
  isAuthenticated: boolean;
  onSignInWithGoogle: () => void;
  isFirebaseConfigured: boolean;
}

export default function SavedContactsList({
  contacts,
  loading,
  onDeleteContact,
  onClearAll,
  isAuthenticated,
  onSignInWithGoogle,
  isFirebaseConfigured
}: SavedContactsListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza de que deseja excluir este contato?')) {
      setDeletingId(id);
      try {
        await onDeleteContact(id);
      } catch (err) {
        console.error("Error deleting contact:", err);
      } finally {
        setDeletingId(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400" id="firestore-loading-state">
        <Loader2 size={36} className="animate-spin text-slate-800" />
        <p className="text-sm font-medium">Buscando do Firestore...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" id="saved-contacts-container">
      {contacts.length === 0 ? (
        <div className="text-center py-12 px-4 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200" id="no-saved-contacts">
          <div className="h-10 w-10 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
            <UserCheck size={18} />
          </div>
          <p className="text-sm font-semibold text-slate-600">Nenhum contato salvo ainda.</p>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
            Vá para a guia "Contatos API" ou "Novo Contato" e salve elementos no Firestore.
          </p>
        </div>
      ) : (
        <div className="space-y-3" id="saved-contacts-mapped-list">
          {onClearAll && (
            <div className="flex justify-end pr-1 pb-1">
              <button
                onClick={onClearAll}
                className="text-xs font-semibold text-rose-650 hover:text-rose-800 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                id="btn-clear-all-saved"
              >
                <Trash2 size={13} />
                Remover Todos os Contatos
              </button>
            </div>
          )}

          {contacts.map((contact) => (
            <motion.div
              key={contact.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-4 bg-white border border-slate-100 hover:border-slate-200 hover:shadow-xs rounded-2xl flex items-center justify-between gap-3 text-left transition-all"
              id={`saved-contact-identity-${contact.id}`}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                {/* Avatar with unique pattern/color */}
                <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-100 text-slate-800 font-bold text-sm flex items-center justify-center border border-slate-250/50 shadow-xs">
                  {contact.name ? contact.name.split(' ').map(part => part[0]).slice(0, 2).join('') : '?'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="font-semibold text-slate-900 text-sm truncate leading-snug">{contact.name}</h4>
                    <span className="text-[8px] bg-slate-900 text-white px-2 py-0.5 rounded-md font-sans font-medium tracking-tight">Firestore</span>
                  </div>
                  <p className="text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
                    <Mail size={12} className="text-slate-400 shrink-0" />
                    {contact.email}
                  </p>
                  {contact.createdAt && (
                    <p className="text-[9px] text-slate-400 truncate flex items-center gap-1 mt-1">
                      <Calendar size={10} className="text-slate-400/80 shrink-0" />
                      <span>
                        Cadastrado em:{' '}
                        {contact.createdAt instanceof Date
                          ? contact.createdAt.toLocaleString('pt-BR')
                          : typeof contact.createdAt?.toDate === 'function'
                          ? contact.createdAt.toDate().toLocaleString('pt-BR')
                          : JSON.stringify(contact.createdAt)
                        }
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="shrink-0 pl-1">
                <button
                  onClick={() => contact.id && handleDelete(contact.id)}
                  disabled={deletingId !== null}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Excluir do Firestore"
                  id={`btn-delete-saved-${contact.id}`}
                >
                  {deletingId === contact.id ? (
                    <Loader2 size={16} className="animate-spin text-rose-500" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
