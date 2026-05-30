# Guia de Configuração e Execução do Expo no seu Computador Local

Como nosso ambiente de simulação na nuvem executa um ambiente Web integrado (React SPA + Vite), criamos o emulador visual que reflete fidedignamente o funcionamento do **Expo Go**. 

No entanto, para executar o código diretamente no **seu computador e celular usando o Expo Real**, preparamos este guia completo passo-a-passo.

---

## 🛠️ Método A: Usando o código Nativo Expo (Recomendado!)

Para facilitar sua vida, criamos um arquivo chamado `App-ExpoNative.tsx` na raiz deste projeto. Ele possui o código completo adaptado inteiramente para componentes móveis padrão do React Native (`View`, `Text`, `ScrollView`, `TextInput`, `StyleSheet` do React Native), em vez de elementos HTML de navegador.

### Passo 1: Inicialize um projeto Expo Limpo na sua máquina
No seu terminal local (computador), execute:
```bash
npx create-expo-app gerenciador-de-contatos --template blank-typescript
```
*(Esse comando já cria o projeto com TypeScript, configurado e pronto).*

### Passo 2: Entre na pasta do projeto recém-criado
```bash
cd gerenciador-de-contatos
```

### Passo 3: Instale o Firebase SDK no seu projeto Expo
O Expo exige que bibliotecas externas sejam instaladas com o comando `npx expo install` para garantir a versão compatível correta com o SDK do Expo:
```bash
npx expo install firebase
```

### Passo 4: Substitua o arquivo principal do aplicativo
1. Abra a pasta do projeto criado no seu editor de código (VS Code, por exemplo).
2. Substitua todo o conteúdo do arquivo `App.tsx` (ou `App.js`) que foi gerado pelo código que colocamos no arquivo `/App-ExpoNative.tsx` deste projeto.
3. Altere o objeto `firebaseConfig` no topo do arquivo com as suas próprias credenciais reais do Firebase (obtidas na página de configurações do seu projeto no Firebase Console).

### Passo 5: Execute o Expo no seu computador
```bash
npx expo start
```
* **Para abrir no celular:** Baixe o aplicativo **Expo Go** na Google Play Store (Android) ou App Store (iOS). Escaneie o QR Code que aparecerá no terminal com a câmera (iOS) ou com o app Expo Go (Android).
* **Para abrir no navegador:** Aperte a tecla `w` no terminal para iniciar no ambiente web local.

---

## 🛠️ Método B: Entendendo o erro "Unable to find expo" no seu Download

Se você extraiu o arquivo ZIP baixado deste ambiente e tentou rodar `npx expo start --web` diretamente na pasta raiz dele, o terminal informará o erro:
`Unable to find expo in this project - have you run yarn / npm install yet?`

### Por que isso acontece?
Este ambiente web da nuvem utiliza um template otimizado de alto desempenho baseado em **Vite (React Web SPA)** para carregar a simulação no seu navegador de forma instantânea. Ele não vem com o pacote `expo` instalado na pasta principal de desenvolvimento da web.

### Como rodar este projeto web exato na sua máquina?
Se você quiser rodar a versão web (com os simuladores e beacons) localmente na sua máquina:

1. Escolha o seu gerenciador (nós usamos **npm** por padrão):
   ```bash
   npm install
   ```
2. Após finalizar a instalação de todas as dependências do projeto web, rode o comando de desenvolvimento:
   ```bash
   npm run dev
   ```
   *(Ele abrirá o servidor web no link http://localhost:3000 com toda a simulação que você vê no navegador rodando localmente!)*

Qualquer dúvida ou caso queira ajustar mais alguma parte, conte comigo!
