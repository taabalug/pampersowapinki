
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);

// Konfiguracja Socket.io z obsługą CORS
const io = new Server(server, {
  cors: {
    origin: "*", // W produkcji należy ograniczyć domenę
    methods: ["GET", "POST"]
  }
});

// Serwowanie plików statycznych (jeśli zbudowano frontend)
app.use(express.static(path.join(__dirname, 'dist')));

// Globalny stan odtwarzacza
let roomState = {
  isPlaying: false,
  currentTime: 0,
  lastUpdate: Date.now(),
  sourceType: 'LOCAL', // 'LOCAL' | 'YOUTUBE' | 'TIKTOK' | 'GENERIC'
  youtubeId: '',
  remoteUrl: '',
  // W przypadku pliku lokalnego, każdy musi mieć go u siebie, 
  // serwer synchronizuje tylko czas i stan odtwarzania.
};

io.on('connection', (socket) => {
  console.log('Nowy użytkownik połączony:', socket.id);

  // 1. Wyślij aktualny stan nowemu użytkownikowi
  // Obliczamy przewidywany czas na podstawie upływu czasu, jeśli wideo gra
  let currentSeekTime = roomState.currentTime;
  if (roomState.isPlaying) {
    const timeDiff = (Date.now() - roomState.lastUpdate) / 1000;
    currentSeekTime += timeDiff;
  }

  socket.emit('SYNC_STATE', {
    ...roomState,
    currentTime: currentSeekTime
  });

  // 2. Obsługa zdarzeń od klienta

  socket.on('PLAY', () => {
    roomState.isPlaying = true;
    roomState.lastUpdate = Date.now();
    // Broadcast do wszystkich (włącznie z nadawcą dla pewności synchronizacji)
    io.emit('PLAY'); 
    console.log('Odtwarzanie wznowione');
  });

  socket.on('PAUSE', () => {
    // Obliczamy, gdzie zatrzymaliśmy, aby zapisać dokładny czas
    if (roomState.isPlaying) {
        const timeDiff = (Date.now() - roomState.lastUpdate) / 1000;
        roomState.currentTime += timeDiff;
    }
    roomState.isPlaying = false;
    roomState.lastUpdate = Date.now();
    
    io.emit('PAUSE');
    console.log('Odtwarzanie zatrzymane');
  });

  socket.on('SEEK', (time) => {
    roomState.currentTime = time;
    roomState.lastUpdate = Date.now();
    io.emit('SEEK', time);
    console.log('Przewinięto do:', time);
  });

  socket.on('CHANGE_SOURCE', (payload) => {
    // payload: { type: SourceType, youtubeId?: string, remoteUrl?: string }
    roomState.sourceType = payload.type;
    roomState.youtubeId = payload.youtubeId || '';
    roomState.remoteUrl = payload.remoteUrl || '';
    roomState.currentTime = 0;
    roomState.isPlaying = false;
    
    io.emit('CHANGE_SOURCE', payload);
    console.log('Zmiana źródła:', payload);
  });

  socket.on('disconnect', () => {
    console.log('Użytkownik rozłączony:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Serwer Watch Party działa na porcie ${PORT}`);
});
