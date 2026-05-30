import React, { useState } from 'react';
import { JSONPlaceholderUser } from '../types';
import { Search, Loader2, Check, UserPlus, Mail, Globe, Phone, Trash2, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';

interface ApiUsersListProps {
  users: JSONPlaceholderUser[];
  loading: boolean;
  onSaveToFirestore: (name: string, email: string) => Promise<boolean>;
  savedEmails: string[];
  onClearAll?: () => void;
  onRemoveItem?: (id: number) => void;
}

export default function ApiUsersList({ 
  users, 
  loading, 
  onSaveToFirestore, 
  savedEmails,
  onClearAll,
  onRemoveItem
}: ApiUsersListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);
  const [filterMode, setFilterMode] = useState<'saved' | 'all'>('saved');

  // Filter users by search term and filter mode
  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterMode === 'saved') {
      const isAlreadySaved = savedEmails.includes(u.email.toLowerCase());
      return matchesSearch && isAlreadySaved;
    }
    return matchesSearch;
  });

  const handleSave = async (id: number, name: string, email: string) => {
    setSavingId(id);
    try {
      await onSaveToFirestore(name, email);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400" id="api-loading-state">
        <Loader2 size={36} className="animate-spin text-slate-800" />
        <p className="text-sm font-medium">Buscando contatos da API...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" id="api-users-container">
      {/* Search Input styled like a mobile controller */}
      <div className="flex flex-col gap-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar nos contatos da API..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 placeholder-slate-400 rounded-xl border border-slate-200/80 focus:border-slate-850 focus:ring-2 focus:ring-slate-100 outline-none transition-all text-xs"
            id="search-api-users"
          />
        </div>

        {/* Toggles for filtering suggestions */}
        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/40">
            <button
              onClick={() => setFilterMode('saved')}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                filterMode === 'saved'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="btn-filter-saved-suggestions"
            >
              Apenas Salvos
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="btn-filter-all-suggestions"
            >
              Todas as Sugestões
            </button>
          </div>

          {onClearAll && filteredUsers.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-[10px] font-bold text-rose-650 hover:text-rose-800 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
              id="btn-clear-all-api-users"
            >
              <Trash2 size={11} />
              Limpar Lista
            </button>
          )}
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="text-center py-12 px-4 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 animate-fade-in" id="no-api-users-found">
          <p className="text-xs font-semibold text-slate-600">
            {filterMode === 'saved' 
              ? 'Nenhum dos contatos da API está no seu banco do Firestore.' 
              : 'Nenhum contato encontrado ou sugerido.'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {filterMode === 'saved' 
              ? 'Mude o filtro para "Todas as Sugestões" e clique em "addDoc" para salvá-los.' 
              : 'Todos os contatos sugeridos foram limpos ou filtrados.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3" id="api-users-mapped-list">
          {filteredUsers.map((user) => {
            const isAlreadySaved = savedEmails.includes(user.email.toLowerCase());
            
            return (
              <motion.div
                key={user.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-white rounded-2xl border border-slate-100 shadow-xs hover:border-slate-200/80 transition-all flex items-center justify-between gap-3 text-left relative group/card"
                id={`api-user-card-${user.id}`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  {/* Avatar with Initials */}
                  <div className="h-9 w-9 shrink-0 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center border border-slate-200/50">
                    {user.name.split(' ').map(part => part[0]).slice(0, 2).join('')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-slate-900 text-xs truncate leading-snug">{user.name}</h4>
                    <p className="text-[10px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                      <Mail size={11} className="text-slate-400 shrink-0" />
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1">
                  {/* Option to dismiss/remove individual suggestion */}
                  {onRemoveItem && (
                    <button
                      onClick={() => onRemoveItem(user.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-605 hover:bg-slate-100/80 cursor-pointer transition-colors"
                      title="Ocultar sugestão"
                      id={`btn-hide-api-${user.id}`}
                    >
                      <EyeOff size={13} />
                    </button>
                  )}

                  {isAlreadySaved ? (
                    <div 
                      className="px-2 py-1 rounded-lg bg-[#ecfdf5] text-[#059669] font-bold text-[10px] flex items-center gap-1 cursor-default"
                      id={`saved-badge-${user.id}`}
                    >
                      <Check size={12} />
                      <span>Salvo</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSave(user.id, user.name, user.email)}
                      disabled={savingId !== null}
                      style={{ transition: 'all 0.2s ease-in-out' }}
                      className="px-2 py-1 rounded-lg bg-[#1a1a1a] hover:bg-black text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                      id={`btn-save-api-${user.id}`}
                    >
                      {savingId === user.id ? (
                        <>
                          <Loader2 size={12} className="animate-spin text-white" />
                          <span>addDoc...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus size={12} />
                          <span>addDoc</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
