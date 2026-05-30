import React, { useState } from 'react';
import { Smartphone, RotateCcw, CheckCircle2, AppWindow } from 'lucide-react';

interface ExpoSimulatorProps {
  children: (activeTab: number, setActiveTab: (tab: number) => void) => React.ReactNode;
  activeTab: number;
  setActiveTab: (tab: number) => void;
}

export default function ExpoSimulator({
  children,
  activeTab,
  setActiveTab,
}: ExpoSimulatorProps) {
  const [deviceTheme, setDeviceTheme] = useState<'iphone' | 'android'>('iphone');
  const [showQrCode, setShowQrCode] = useState(false);

  // Formatted date-time for phone status bar
  const [currentTime, setCurrentTime] = useState(() => {
    const d = new Date();
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  });

  React.useEffect(() => {
    const interval = setInterval(() => {
      const d = new Date();
      setCurrentTime(d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-3xl mx-auto px-4 py-4 space-y-6" id="expo-simulator-root">
      
      {/* Seletor de visual de Dispositivo */}
      <div className="flex items-center justify-between w-full max-w-sm gap-2 bg-slate-100 p-1 rounded-2xl text-[11px] font-semibold text-slate-500 shadow-sm border border-slate-200/50" id="device-model-selectors">
        <button
          onClick={() => setDeviceTheme('iphone')}
          className={`flex-1 py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${deviceTheme === 'iphone' ? 'bg-white shadow-xs text-slate-900 font-bold' : 'hover:text-slate-800'}`}
        >
          <Smartphone size={13} />
          Visual de iPhone (iOS)
        </button>
        <button
          onClick={() => setDeviceTheme('android')}
          className={`flex-1 py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${deviceTheme === 'android' ? 'bg-white shadow-xs text-slate-900 font-bold' : 'hover:text-slate-800'}`}
        >
          <Smartphone size={13} />
          Visual de Android (Expo Go)
        </button>
      </div>

      {/* Moldura do Smartphone */}
      <div 
        className={`relative max-w-sm w-full bg-slate-900 shadow-2xl transition-all duration-500 border-slate-850 overflow-hidden ${
          deviceTheme === 'iphone' 
            ? 'rounded-[46px] border-[10px]' 
            : 'rounded-[32px] border-[8px]'
        }`}
        style={{
          borderColor: '#1a1a1a',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)',
        }}
        id="mockup-bezel-shell"
      >
        {/* Câmera e Alto Falante do iPhone */}
        {deviceTheme === 'iphone' && (
          <div className="absolute top-[8px] left-1/2 -translate-x-1/2 w-28 h-6 bg-slate-950 rounded-full z-50 flex items-center justify-end px-3 gap-1 shadow-inner">
            <div className="w-[11px] h-[11px] rounded-full bg-linear-to-b from-slate-950 to-slate-900 border border-slate-800 shrink-0" />
          </div>
        )}

        {/* Punch Hole Câmera do Android */}
        {deviceTheme === 'android' && (
          <div className="absolute top-[10px] left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-950 rounded-full z-50 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-900 shrink-0" />
          </div>
        )}

        {/* Tela Interna do Simulador */}
        <div className="relative bg-slate-50 text-slate-800 h-[640px] flex flex-col select-none overflow-hidden" id="simulator-phone-screen">
          
          {/* Barra de Status */}
          <div 
            className={`flex items-center justify-between text-[11px] font-bold px-5 bg-slate-100 border-b border-slate-200/40 select-none text-slate-600 shrink-0 ${
              deviceTheme === 'iphone' ? 'pt-4 pb-2' : 'pt-2.5 pb-2'
            }`}
            id="status-bar-phone"
          >
            <span>{currentTime}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] bg-slate-900 text-white px-2 py-0.5 rounded-md font-sans">Expo Go</span>
              <span className="text-[10px]">📶</span>
              <span className="text-[10px]">🔋 100%</span>
            </div>
          </div>

          {/* Barra de Título do App dentro do Expo */}
          <div className="bg-white border-b border-slate-150 px-4 py-3 shrink-0 flex items-center justify-between gap-2 shadow-xs" id="app-title-bar-phone">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="h-6 w-6 rounded-md bg-slate-900 text-white font-sans font-bold text-[9px] flex items-center justify-center shadow-inner">EX</span>
              <div className="leading-none min-w-0">
                <h1 className="font-sans font-bold text-xs text-slate-900 truncate">GerenciadorContatos</h1>
                <p className="text-[8px] text-slate-400 font-mono truncate">localhost:3000</p>
              </div>
            </div>

            <button 
              onClick={() => {
                window.location.reload();
              }}
              className="p-1 rounded-lg hover:bg-slate-100 flex items-center text-slate-400 focus:text-slate-900 active:scale-95 cursor-pointer transition-transform"
              title="Recarregar App no Expo"
            >
              <RotateCcw size={12} className="text-slate-500" />
            </button>
          </div>

          {/* Área de rolagem de conteúdo exclusivo do App React Native */}
          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4 shadow-inner" id="phone-content-body-scroll">
            {children(activeTab, setActiveTab)}
          </div>

          {/* Barra de Navegação Inferior (Abas do React Native) */}
          <div className="bg-white border-t border-slate-200/80 px-2 pt-2.5 pb-4 shrink-0 shadow-xs grid grid-cols-3 gap-1 text-center" id="phone-bottom-tab-navigation">
            <button
              onClick={() => setActiveTab(0)}
              className={`flex flex-col items-center gap-1 cursor-pointer select-none transition-colors ${activeTab === 0 ? 'text-slate-900 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
              id="btn-tab-api-users"
            >
              <Smartphone size={17} className={activeTab === 0 ? 'scale-110 text-slate-900' : ''} />
              <span className="text-[9px] leading-none">Contatos API</span>
            </button>

            <button
              onClick={() => setActiveTab(1)}
              className={`flex flex-col items-center gap-1 cursor-pointer select-none transition-colors relative ${activeTab === 1 ? 'text-slate-900 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
              id="btn-tab-saved"
            >
              <CheckCircle2 size={17} className={activeTab === 1 ? 'scale-110 text-slate-900' : ''} />
              <span className="text-[9px] leading-none">Contatos Salvos</span>
            </button>

            <button
              onClick={() => setActiveTab(2)}
              className={`flex flex-col items-center gap-1 cursor-pointer select-none transition-colors ${activeTab === 2 ? 'text-slate-900 font-bold' : 'text-slate-400 hover:text-slate-600'}`}
              id="btn-tab-custom"
            >
              <AppWindow size={17} className={activeTab === 2 ? 'scale-110 text-slate-900' : ''} />
              <span className="text-[9px] leading-none">Novo Contato</span>
            </button>
          </div>

          {/* Linha virtual de Swiping do iPhone */}
          {deviceTheme === 'iphone' && (
            <div className="absolute bottom-[5px] left-1/2 -translate-x-1/2 w-28 h-1 bg-slate-300 rounded-full shrink-0 select-none pointer-events-none" />
          )}
        </div>
      </div>

      {/* Seção Simplificada do QR Code Expo Go abaixo do telefone */}
      <div className="bg-white border border-slate-250/60 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between text-slate-600 gap-4 w-full max-w-sm shadow-xs" id="qr-expo-section">
        <div className="space-y-1 text-center sm:text-left flex-1">
          <h4 className="font-extrabold text-slate-900 text-sm">Rodar no Celular Real</h4>
          <p className="text-[11px] text-slate-550 leading-relaxed">
            Instale o aplicativo <strong>Expo Go</strong> no seu telefone e digitalize este QR Code para rodar o app nativamente.
          </p>
          <button 
            onClick={() => setShowQrCode(!showQrCode)} 
            className="mt-1.5 text-xs text-slate-900 font-bold hover:underline cursor-pointer"
          >
            {showQrCode ? 'Ocultar Código QR' : 'Visualizar Código QR'}
          </button>
        </div>
        <div className="shrink-0 bg-slate-50 p-1.5 rounded-xl border border-slate-200 h-16 w-16 flex items-center justify-center relative shadow-inner">
          {showQrCode ? (
            <img 
              src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=exp://u.expo.dev/jsonplaceholder-firebase-applet" 
              alt="Expo QR Code" 
              className="h-12 w-12"
            />
          ) : (
            <div className="h-12 w-12 bg-slate-200/60 flex items-center justify-center text-slate-800 text-[10px] font-black leading-none rounded-lg">EXPO</div>
          )}
        </div>
      </div>

      <p className="text-[10px] text-slate-400 text-center select-none max-w-xs leading-normal">
        💡 Use as abas do emulador móvel para cadastrar contatos (addDoc) e visualizar os resultados em tempo real na nuvem do Google Firestore.
      </p>
    </div>
  );
}
