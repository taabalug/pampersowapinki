
import React, { useState, useEffect, useRef } from 'react';
import { VideoSourceType, PlayerState, SyncEvent } from './types';
import VideoPlayer from './components/VideoPlayer';
import KickChat from './components/KickChat';
import RetroButton from './components/RetroButton';
import RetroVolume from './components/RetroVolume';
import { socket } from './services/socketMock';

const App: React.FC = () => {
  // Stan Aplikacji
  const [playerState, setPlayerState] = useState<PlayerState>({
    isPlaying: false,
    currentTime: 0,
    volume: 50,
    sourceType: VideoSourceType.LOCAL,
    youtubeId: '',
    localFileUrl: null,
    remoteUrl: ''
  });

  const [chatChannel, setChatChannel] = useState<string>('slodkapinki');
  const [chatInput, setChatInput] = useState<string>('slodkapinki');
  const [netInput, setNetInput] = useState<string>(''); // Zmieniona nazwa z ytInput
  
  // Ref do inputa pliku, aby go resetować
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Socket.io Mock Listeners ---
  useEffect(() => {
    socket.connect();
    
    const unsubscribe = socket.on((event: SyncEvent) => {
      console.log('Otrzymano zdarzenie z serwera:', event);
      
      switch (event.type) {
        case 'PLAY':
          setPlayerState(prev => ({ ...prev, isPlaying: true }));
          break;
        case 'PAUSE':
          setPlayerState(prev => ({ ...prev, isPlaying: false }));
          break;
        case 'SEEK':
          setPlayerState(prev => ({ ...prev, currentTime: event.payload }));
          break;
        case 'CHANGE_SOURCE':
          setPlayerState(prev => ({
             ...prev, 
             sourceType: event.payload.type,
             youtubeId: event.payload.youtubeId,
             remoteUrl: event.payload.remoteUrl,
             isPlaying: false,
             currentTime: 0
          }));
          break;
        case 'SYNC_REQUEST':
             break;
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // --- Handlers ---

  const handlePlayPause = () => {
    // Dla TikToka i Kicka przycisk play/pause może nie działać idealnie (brak API), ale zostawiamy go dla spójności UI
    const newState = !playerState.isPlaying;
    setPlayerState(prev => ({ ...prev, isPlaying: newState }));
    socket.emit(newState ? 'PLAY' : 'PAUSE', null);
  };

  const handleVolumeChange = (newVol: number) => {
    setPlayerState(prev => ({ ...prev, volume: newVol }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPlayerState(prev => ({
        ...prev,
        sourceType: VideoSourceType.LOCAL,
        localFileUrl: url,
        isPlaying: false,
        currentTime: 0
      }));
      socket.emit('CHANGE_SOURCE', { type: VideoSourceType.LOCAL, youtubeId: '', remoteUrl: '' });
    }
  };

  const handleNetworkSubmit = () => {
    const input = netInput.trim();
    if (!input) return;

    let type = VideoSourceType.GENERIC;
    let payload: any = { type: VideoSourceType.GENERIC, youtubeId: '', remoteUrl: input };

    // 1. Wykrywanie YouTube
    if (input.includes('youtube.com') || input.includes('youtu.be')) {
      type = VideoSourceType.YOUTUBE;
      let id = '';
      if (input.includes('v=')) {
        id = input.split('v=')[1]?.split('&')[0];
      } else if (input.includes('youtu.be/')) {
        id = input.split('youtu.be/')[1];
      }
      payload = { type, youtubeId: id, remoteUrl: '' };
    }
    // 2. Wykrywanie TikTok
    else if (input.includes('tiktok.com')) {
      type = VideoSourceType.TIKTOK;
      // TikTok potrzebuje pełnego URL do embeda
      payload = { type, youtubeId: '', remoteUrl: input };
    }
    // 3. Wykrywanie Kick
    else if (input.includes('kick.com')) {
      type = VideoSourceType.KICK;
      // Wyciąganie nazwy kanału z URL (np. https://kick.com/slodkapinki -> slodkapinki)
      const urlParts = input.split('/');
      // Pobiera ostatni segment, np. kick.com/channel -> channel, ignoruje ew. query params
      const channelName = urlParts.filter(p => p.trim() !== '').pop()?.split('?')[0] || '';
      
      payload = { type, youtubeId: '', remoteUrl: channelName };
      
      // Opcjonalnie: zaktualizuj też czat, jeśli to Kick
      if (channelName) {
        setChatInput(channelName);
        setChatChannel(channelName);
      }
    }
    // 4. Wykrywanie bezpośrednich plików (wszystko inne traktowane jako Generic MP4/WebStream)
    else {
      type = VideoSourceType.GENERIC;
      payload = { type, youtubeId: '', remoteUrl: input };
    }

    setPlayerState(prev => ({
      ...prev,
      sourceType: type,
      youtubeId: payload.youtubeId,
      remoteUrl: payload.remoteUrl,
      isPlaying: false,
      currentTime: 0
    }));
    
    socket.emit('CHANGE_SOURCE', payload);
  };

  const handleChatChange = () => {
    if (chatInput.trim()) {
      setChatChannel(chatInput.trim());
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col p-2 md:p-4 text-retro-white overflow-hidden box-border">
      {/* HEADER */}
      <header className="flex flex-shrink-0 justify-between items-center border-b-4 border-white pb-2 mb-4 bg-black/80 p-2">
        <h1 className="text-sm md:text-2xl text-retro-green drop-shadow-[2px_2px_0px_rgba(255,255,255,0.5)] tracking-widest">
          WATCH_PARTY.EXE
        </h1>
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2 border-2 border-red-500 px-2 py-1 bg-black">
             <div className="bg-red-500 w-2 h-2 md:w-3 md:h-3 animate-ping"></div>
             <span className="text-[10px] md:text-xs text-red-500">REC ● LIVE</span>
          </div>
          <span className="hidden md:inline text-xs">GRACZ 1 (HOST)</span>
        </div>
      </header>

      {/* MAIN CONTENT GRID */}
      <div className="flex-grow flex flex-col lg:flex-row gap-4 min-h-0">
        
        {/* LEFT COLUMN: VIDEO & CONTROLS */}
        <div className="flex-grow lg:w-3/4 flex flex-col min-h-0 gap-4">
          
          {/* VIDEO CONTAINER */}
          <div className="flex-grow relative border-4 border-white bg-black shadow-retro min-h-[200px]">
            <VideoPlayer 
              state={playerState} 
              onTimeUpdate={(t) => {/* Opcjonalne: aktualizacja lokalnego paska czasu */}}
              onEnded={() => setPlayerState(p => ({...p, isPlaying: false}))}
            />
            {/* Nakładka CRT usunięta dla czystego obrazu */}
          </div>
          
          {/* CONTROL DASHBOARD */}
          <div className="border-4 border-white bg-black/90 p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-retro flex-shrink-0">
             
             {/* Playback Controls */}
             <div className="flex items-center gap-4 w-full md:w-auto">
               <RetroButton onClick={handlePlayPause} className="w-full md:w-auto min-w-[120px]">
                 {playerState.isPlaying ? 'PAUSE ||' : 'PLAY ►'}
               </RetroButton>
               
               {/* Time Display - Ukrywany dla TikToka i Kicka, bo tam nie mamy kontroli nad czasem */}
               {playerState.sourceType !== VideoSourceType.TIKTOK && playerState.sourceType !== VideoSourceType.KICK && (
                 <div className="hidden md:flex flex-col border-2 border-gray-700 bg-black px-2 py-1 font-mono text-xs text-retro-green">
                   <span>TIME</span>
                   <span>{Math.floor(playerState.currentTime / 60).toString().padStart(2, '0')}:{(Math.floor(playerState.currentTime) % 60).toString().padStart(2, '0')}</span>
                 </div>
               )}
             </div>

             {/* Mana/Volume Bar */}
             <div className="w-full md:w-auto">
               <RetroVolume volume={playerState.volume} onChange={handleVolumeChange} />
             </div>
          </div>

          {/* SOURCE SELECTION (Mini Panel) */}
          <section className="border-4 border-gray-600 bg-black/80 p-3 grid md:grid-cols-2 gap-4 flex-shrink-0">
            {/* Local Source */}
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-retro-purple"></div>
              <span className="text-[10px] text-retro-purple">SOURCE A (LOCAL)</span>
              <input 
                type="file" 
                accept="video/*" 
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer ml-auto border-2 border-white px-2 py-1 text-[10px] hover:bg-white hover:text-black">
                LOAD FILE
              </label>
            </div>

            {/* Network Source (YT / TikTok / MP4 / KICK) */}
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500"></div>
              <span className="text-[10px] text-red-500">SOURCE B (NET)</span>
              <div className="flex flex-grow gap-1 ml-2">
                 <input 
                   className="flex-grow bg-black border border-white text-[10px] px-1 text-white focus:outline-none placeholder-gray-600"
                   placeholder="YT / TIKTOK / KICK / URL"
                   value={netInput}
                   onChange={(e) => setNetInput(e.target.value)}
                 />
                 <button onClick={handleNetworkSubmit} className="border border-white text-[10px] px-2 hover:bg-red-900">SET</button>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: KICK CHAT */}
        <div className="lg:w-1/4 h-[300px] lg:h-auto flex flex-col gap-2 min-h-0 flex-shrink-0">
          <div className="flex-grow border-4 border-white shadow-retro flex flex-col min-h-0 bg-black">
             <KickChat channel={chatChannel} />
          </div>
          
          <div className="border-4 border-white bg-black p-2 flex gap-2 shadow-retro flex-shrink-0">
            <input 
              className="bg-transparent text-xs w-full focus:outline-none text-retro-green font-retro placeholder-gray-700"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="NAZWA KANAŁU..."
              onKeyDown={(e) => e.key === 'Enter' && handleChatChange()}
            />
            <button 
              onClick={handleChatChange}
              className="text-xs bg-retro-green text-black px-3 hover:bg-white border-2 border-retro-green hover:border-white transition-colors"
            >
              GO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
