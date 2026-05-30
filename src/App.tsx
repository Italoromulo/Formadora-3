/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  db, 
  isFirebaseConfigured, 
  handleFirestoreError, 
  OperationType 
} from './firebase';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  serverTimestamp 
} from 'firebase/firestore';
import { Contact, JSONPlaceholderUser } from './types';

// Importing modular subcomponents
import ExpoSimulator from './components/ExpoSimulator';
import ApiUsersList from './components/ApiUsersList';
import SavedContactsList from './components/SavedContactsList';
import AddContactForm from './components/AddContactForm';
import { Code, BookOpen } from 'lucide-react';

export default function App() {
  const [users, setUsers] = useState<JSONPlaceholderUser[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // 1. Consumir usuários da API JSONPlaceholder com fetch()
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/users');
      if (!response.ok) {
        throw new Error(`Erro HTTP: status ${response.status}`);
      }
      const data: JSONPlaceholderUser[] = await response.json();
      setUsers(data);
    } catch (err: any) {
      console.error(`Falha ao consumir API externa: ${err.message}`);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // 3. Ouvinte do Firestore em tempo real (onSnapshot)
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      const stored = localStorage.getItem('mock_saved_contacts');
      try {
        setContacts(stored ? JSON.parse(stored) : []);
      } catch (e) {
        setContacts([]);
      }
      setLoadingContacts(false);
      return;
    }

    setLoadingContacts(true);
    
    const colRef = collection(db, 'contacts');
    const q = query(colRef);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Contact[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            id: docSnap.id,
            name: d.name || d.nome || '', // aceita d.name e retrocompatibilidade com d.nome
            email: d.email || '',
          });
        });

        // Ordenar os contatos salos em ordem alfabética por nome
        list.sort((a, b) => a.name.localeCompare(b.name));

        setContacts(list);
        setLoadingContacts(false);
      },
      (error) => {
        setLoadingContacts(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'contacts');
        } catch (err) {
          console.error(err);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // 4. Método para Salvar Contato no Banco de Dados
  const handleAddContact = async (name: string, email: string) => {
    const lowercaseEmail = email.toLowerCase();

    // Evitar salvar e-mails duplicados
    if (contacts.some(c => c.email.toLowerCase() === lowercaseEmail)) {
      alert(`O contato com o e-mail ${email} já está gravado.`);
      return true; 
    }

    if (isFirebaseConfigured && db) {
      try {
        const colRef = collection(db, 'contacts');
        const payload = {
          name,  // campo 'name' solicitado
          email, // campo 'email' solicitado
        };

        await addDoc(colRef, payload);
        return true;
      } catch (error: any) {
        console.error(`Falha ao salvar no Firestore: ${error.message}`);
        return false;
      }
    } else {
      // Simulação no LocalStorage do navegador
      const newContact: Contact = {
        id: 'mock_' + Date.now(),
        name,
        email,
      };

      const updated = [newContact, ...contacts];
      setContacts(updated);
      localStorage.setItem('mock_saved_contacts', JSON.stringify(updated));
      return true;
    }
  };

  // 5. Método para Excluir um Contato
  const handleDeleteContact = async (id: string) => {
    // Atualização otimista imediata na interface
    setContacts(prev => prev.filter((c) => c.id !== id));

    if (isFirebaseConfigured && db) {
      try {
        const docRef = doc(db, 'contacts', id);
        await deleteDoc(docRef);
        return true;
      } catch (error: any) {
        console.error(`Falha ao excluir do Firestore: ${error.message}`);
        alert(`Erro ao remover contato do Firestore: ${error.message}`);
        // Se falhar de verdade, o onSnapshot do Firestore recuperará o estado correto na próxima sincronização
        return false;
      }
    } else {
      // Exclusão local no LocalStorage
      const updated = contacts.filter((c) => c.id !== id);
      localStorage.setItem('mock_saved_contacts', JSON.stringify(updated));
      return true;
    }
  };

  // 6. Método para Excluir Todos os Contatos
  const handleClearAllContacts = async () => {
    if (contacts.length === 0) {
      alert('Nenhum contato cadastrado para remover.');
      return;
    }

    const confirmLog = window.confirm(`Deseja mesmo remover todos os ${contacts.length} contatos atuais do banco de dados?`);
    if (!confirmLog) return;

    // Guarda histórico para reversão em caso de falha física no banco
    const previousContacts = [...contacts];
    setContacts([]); // Limpa instantaneamente a tela

    if (isFirebaseConfigured && db) {
      try {
        // Exclui todos do Firestore de forma assíncrona
        const promises = previousContacts.map(c => {
          if (c.id) {
            const docRef = doc(db, 'contacts', c.id);
            return deleteDoc(docRef);
          }
          return Promise.resolve();
        });
        await Promise.all(promises);
        alert('Todos os contatos foram removidos com sucesso do Firestore!');
      } catch (error: any) {
        console.error(`Falha ao limpar todos os contatos do Firestore: ${error.message}`);
        alert(`Ocorreu um erro ao excluir contatos: ${error.message}`);
        setContacts(previousContacts); // Desfaz a deleção otimista em caso de erro real
      }
    } else {
      // LocalStorage local clear
      localStorage.setItem('mock_saved_contacts', JSON.stringify([]));
      alert('Contatos simulados limpos localmente!');
    }
  };

  // 7. Métodos para sugestões da API
  const handleClearSuggestions = () => {
    setUsers([]);
  };

  const handleRemoveSuggestion = (id: number) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  // Array contendo e-mails já gravados
  const savedEmails = contacts.map((c) => c.email.toLowerCase());

  return (
    <div className="min-h-screen bg-[#f5f5f5] font-sans tracking-tight text-slate-900 pb-12" id="app-wrapper-frame">
      {/* Visual Workspace Hero Header */}
      <header className="bg-white border-b border-slate-200 py-6 mb-8 shadow-xs" id="app-main-header">
        <div className="w-full max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-slate-900 text-white font-black text-xs">EX</span>
              <h1 className="font-sans font-extrabold text-2xl text-slate-900 tracking-tight leading-none">
                Agenda de Contatos
              </h1>
            </div>
            <p className="text-xs text-slate-500">
              Sincronize contatos da API externa ou crie novos salvando-os em tempo real no Google Firestore.
            </p>
          </div>

        </div>
      </header>

      {/* Primary Simulator Panel */}
      <ExpoSimulator
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      >
        {(tab) => (
          <div className="space-y-4" id="phone-screens-wrapper">
            {tab === 0 && (
              <div className="space-y-2">
                <div className="mb-0.5 text-left">
                  <h2 className="font-sans font-bold text-base text-slate-900 flex items-center gap-1">
                    👥 Sugestões da API
                  </h2>
                  <p className="text-[11px] text-slate-500">Clique em "addDoc" para salvar qualquer contato no banco.</p>
                </div>
                <ApiUsersList
                  users={users}
                  loading={loadingUsers}
                  onSaveToFirestore={handleAddContact}
                  savedEmails={savedEmails}
                  onClearAll={handleClearSuggestions}
                  onRemoveItem={handleRemoveSuggestion}
                />
              </div>
            )}

            {tab === 1 && (
              <div className="space-y-2">
                <div className="mb-0.5 text-left flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-sans font-bold text-base text-slate-900">
                      📂 Contatos Salvos
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Atualizado em tempo real com o Firestore.
                    </p>
                  </div>
                </div>
                <SavedContactsList
                  contacts={contacts}
                  loading={loadingContacts}
                  onDeleteContact={handleDeleteContact}
                  onClearAll={handleClearAllContacts}
                  isAuthenticated={true}
                  onSignInWithGoogle={() => {}}
                  isFirebaseConfigured={isFirebaseConfigured}
                />
              </div>
            )}

            {tab === 2 && (
              <div className="space-y-2">
                <AddContactForm onAddContact={handleAddContact} />
              </div>
            )}
          </div>
        )}
      </ExpoSimulator>

      {/* Documentation and Walkthrough footer */}
      <footer className="w-full max-w-2xl mx-auto px-6 mt-16 text-center text-slate-400 text-xs border-t border-slate-200 pt-6 space-y-4 select-none" id="app-footer">
        <p className="leading-relaxed">
          Este aplicativo é um estudo conceitual estruturado em <strong>React 18 + Vite</strong> e <strong>Tailwind CSS</strong>, simulando o ambiente do <strong>Expo Go</strong> em dispositivos móveis.
        </p>
        <div className="flex justify-center gap-6 text-slate-400 text-[11px]" id="links-suporte">
          <span className="flex items-center gap-1 hover:text-slate-600 transition-colors">
            <Code size={12} />
            addDoc() e firestore
          </span>
          <span className="flex items-center gap-1 hover:text-slate-600 transition-colors">
            <BookOpen size={12} />
            JSONPlaceholder API
          </span>
        </div>
      </footer>
    </div>
  );
}
