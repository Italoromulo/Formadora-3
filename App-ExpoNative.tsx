// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert, 
  StatusBar,
  SafeAreaView
} from 'react-native';

// --- FIREBASE CONFIGURATION & INITIALIZATION ---
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  serverTimestamp 
} from 'firebase/firestore';

// COMPORTAMENTO IMPORTANTE:
// Substitua pelas credenciais de seu projeto Firebase Console local
const firebaseConfig = {
  apiKey: "SUA_API_KEY_AQUI",
  authDomain: "SEU_AUTH_DOMAIN_AQUI",
  projectId: "SEU_PROJECT_ID_AQUI",
  storageBucket: "SEU_STORAGE_BUCKET_AQUI",
  messagingSenderId: "SEU_SENDER_ID_AQUI",
  appId: "SEU_APP_ID_AQUI"
};

// Inicialização segura
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export default function App() {
  const [users, setUsers] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [activeTab, setActiveTab] = useState<'api' | 'saved' | 'custom'>('api');

  // Form Inputs
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Fetch JSONPlaceholder users using fetch()
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await fetch('https://jsonplaceholder.typicode.com/users');
      if (!response.ok) throw new Error('Erro ao buscar dados');
      const data = await response.json();
      setUsers(data);
    } catch (error: any) {
      Alert.alert('Erro', 'Não foi possível carregar os usuários da API: ' + error.message);
    } finally {
      setLoadingUsers(false);
    }
  };

  // 2. Escuta em tempo real do Firestore para Contatos Salvos
  useEffect(() => {
    fetchUsers();

    const colRef = collection(db, 'contacts');
    const q = query(colRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          name: d.name || d.nome || '',
          email: d.email || '',
        });
      });
      
      // Ordenação alfabética por name
      list.sort((a, b) => a.name.localeCompare(b.name));
      
      setContacts(list);
      setLoadingContacts(false);
    }, (error) => {
      console.error(error);
      setLoadingContacts(false);
    });

    return () => unsubscribe();
  }, []);

  // 3. Função para Adicionar Contato usando addDoc() no Firestore
  const handleAddContact = async (name: string, email: string) => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Aviso', 'Preencha o nome e o e-mail.');
      return;
    }

    // Validação básica de e-mail
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Erro', 'Por favor, insira um e-mail válido.');
      return;
    }

    // Evitar duplicados na lista local
    if (contacts.some(c => c.email.toLowerCase() === email.toLowerCase())) {
      Alert.alert('Aviso', 'Este e-mail já está cadastrado.');
      return;
    }

    try {
      const colRef = collection(db, 'contacts');
      await addDoc(colRef, {
        name: name,
        email: email
      });
      
      Alert.alert('Sucesso', `Contato "${name}" salvo com sucesso no Firestore!`);
    } catch (error: any) {
      Alert.alert('Erro no Firestore', error.message);
    }
  };

  // 4. Função para Deletar Contato
  const handleDeleteContact = async (id: string, name: string) => {
    Alert.alert(
      'Remover Contato',
      `Tem certeza que deseja excluir ${name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              const docRef = doc(db, 'contacts', id);
              await deleteDoc(docRef);
            } catch (error: any) {
              Alert.alert('Erro ao excluir', error.message);
            }
          }
        }
      ]
    );
  };

  const handleCustomSubmit = async () => {
    setIsSubmitting(true);
    await handleAddContact(nameInput, emailInput);
    setNameInput('');
    setEmailInput('');
    setIsSubmitting(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Agenda de Contatos</Text>
        <Text style={styles.headerSubtitle}>Sincronização em tempo real</Text>
      </View>

      {/* TABS DE SELEÇÃO */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'api' && styles.tabButtonActive]}
          onPress={() => setActiveTab('api')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'api' && styles.tabButtonTextActive]}>Contatos API</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'saved' && styles.tabButtonActive]}
          onPress={() => setActiveTab('saved')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'saved' && styles.tabButtonTextActive]}>Salvos</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'custom' && styles.tabButtonActive]}
          onPress={() => setActiveTab('custom')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'custom' && styles.tabButtonTextActive]}>Novo</Text>
        </TouchableOpacity>
      </View>

      {/* CONTEÚDO PRINCIPAL (MAPPED COM .map() CONFORME REQUISITO) */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {activeTab === 'api' && (
          <View>
            <Text style={styles.sectionTitle}>Usuários da API (Placeholder)</Text>
            {loadingUsers ? (
              <ActivityIndicator size="large" color="#1a1a1a" style={styles.loader} />
            ) : (
              // Usando .map() direto para exibir as informações conforma requisitado
              users.map((user) => {
                const isAlreadySaved = contacts.some(c => c.email.toLowerCase() === user.email.toLowerCase());
                return (
                  <View key={user.id} style={styles.card}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{user.name.charAt(0)}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{user.name}</Text>
                      <Text style={styles.cardEmail}>{user.email}</Text>
                    </View>
                    {isAlreadySaved ? (
                      <View style={styles.savedBadge}>
                        <Text style={styles.savedBadgeText}>Salvo</Text>
                      </View>
                    ) : (
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={() => handleAddContact(user.name, user.email)}
                      >
                        <Text style={styles.actionButtonText}>addDoc</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </View>
        )}

        {activeTab === 'saved' && (
          <View>
            <Text style={styles.sectionTitle}>Salvos no Firestore</Text>
            {loadingContacts ? (
              <ActivityIndicator size="large" color="#1a1a1a" style={styles.loader} />
            ) : contacts.length === 0 ? (
              <Text style={styles.emptyText}>Nenhum contato salvo ainda no Firestore.</Text>
            ) : (
              // Rendereização por .map() do Firestore
              contacts.map((contact) => (
                <View key={contact.id} style={[styles.card, styles.cardSaved]}>
                  <View style={[styles.avatar, styles.avatarSaved]}>
                    <Text style={styles.avatarTextActive}>{contact.name ? contact.name.charAt(0) : '?'}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardName}>{contact.name}</Text>
                    <Text style={styles.cardEmail}>{contact.email}</Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDeleteContact(contact.id, contact.name)}
                  >
                    <Text style={styles.deleteButtonText}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'custom' && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Adicionar Novo Contato</Text>
            <Text style={styles.formSubtitle}>Informe os dados para enviar novos documentos ao Firestore</Text>

            <Text style={styles.label}>NOME COMPLETO</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: João Silva"
              value={nameInput}
              onChangeText={setNameInput}
            />

            <Text style={styles.label}>E-MAIL</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: joao@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={emailInput}
              onChangeText={setEmailInput}
            />

            <TouchableOpacity 
              style={styles.submitButton}
              onPress={handleCustomSubmit}
              disabled={isSubmitting}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? 'Salvando...' : 'Adicionar Contato (addDoc)'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabButtonActive: {
    backgroundColor: '#f5f5f5',
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
  },
  tabButtonTextActive: {
    color: '#1a1a1a',
    fontWeight: '700',
  },
  scrollContent: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9e9e9e',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  loader: {
    marginTop: 40,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888888',
    fontSize: 14,
    marginTop: 40,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },
  cardSaved: {
    borderColor: '#e5e5e5',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSaved: {
    backgroundColor: '#1a1a1a',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666666',
  },
  avatarTextActive: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  cardEmail: {
    fontSize: 12,
    color: '#888888',
    marginTop: 1,
  },
  actionButton: {
    backgroundColor: '#1a1a1a',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  savedBadge: {
    backgroundColor: '#ecfdf5',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  savedBadgeText: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  deleteButtonText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  formSubtitle: {
    fontSize: 11,
    color: '#888888',
    marginTop: 2,
    marginBottom: 20,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9e9e9e',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#f5f5f5',
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#1a1a1a',
    marginBottom: 16,
  },
  submitButton: {
    backgroundColor: '#1a1a1a',
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  }
});
