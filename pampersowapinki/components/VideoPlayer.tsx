
import React, { useRef, useEffect } from 'react';
import { PlayerState, VideoSourceType } from '../types';

interface VideoPlayerProps {
  state: PlayerState;
  onTimeUpdate: (time: number) => void;
  onEnded: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ state, onTimeUpdate, onEnded }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Synchronizacja stanu wideo z propsami (tylko dla HTML5 Video: LOCAL i GENERIC)
  useEffect(() => {
    const isHtml5Mode = state.sourceType === VideoSourceType.LOCAL || state.sourceType === VideoSourceType.GENERIC;

    if (isHtml5Mode && videoRef.current) {
      const video = videoRef.current;
      
      // Sync Volume
      const vol = Math.max(0, Math.min(1, state.volume / 100));
      if (!isNaN(vol)) video.volume = vol;

      // Sync Time (anty-loop)
      // Sprawdzamy czy różnica czasu jest znacząca (>0.5s) i czy duration jest valid
      if (!isNaN(video.duration) && Math.abs(video.currentTime - state.currentTime) > 0.5) {
        video.currentTime = state.currentTime;
      }

      // Sync Play/Pause
      if (state.isPlaying && video.paused) {
        // Sprawdź czy video ma źródło i nie jest w stanie błędu (3 = NETWORK_NO_SOURCE)
        if (video.networkState !== 3 && video.currentSrc) {
          const playPromise = video.play();
          if (playPromise !== undefined) {
            playPromise.catch(e => {
              // Ignoruj błędy autostartu lub braku źródła, żeby nie śmiecić w konsoli
              console.debug("Video playback prevented (auto-play policy or empty source):", e.message);
            });
          }
        }
      } else if (!state.isPlaying && !video.paused) {
        video.pause();
      }
    }
  }, [state.isPlaying, state.volume, state.currentTime, state.sourceType]);

  // FIX: Hooki muszą być zawsze wywoływane na górze, nie wewnątrz if
  useEffect(() => {
    if (state.sourceType === VideoSourceType.TIKTOK && state.remoteUrl) {
      const scriptId = 'tiktok-embed-script';
      
      let script = document.getElementById(scriptId) as HTMLScriptElement;
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://www.tiktok.com/embed.js';
        script.async = true;
        document.body.appendChild(script);
      } else {
        // Jeśli skrypt już istnieje, a zmieniamy wideo, warto upewnić się, że TikTok przeskanuje nowe elementy
        // @ts-ignore
        if (window.tiktok && window.tiktok.embed) { 
             // @ts-ignore
             window.tiktok.embed.load(); 
        }
      }
    }
  }, [state.sourceType, state.remoteUrl]);

  // --- RENDEROWANIE YOUTUBE ---
  if (state.sourceType === VideoSourceType.YOUTUBE) {
    if (!state.youtubeId) {
      return <EmptyPlaceholder text="WPROWADŹ ID FILMU YOUTUBE" />;
    }

    const src = `https://www.youtube.com/embed/${state.youtubeId}?autoplay=${state.isPlaying ? 1 : 0}&controls=0&enablejsapi=1`;

    return (
      <div className="w-full h-full relative bg-black border-4 border-white">
        <iframe
          width="100%"
          height="100%"
          src={src}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          className="w-full h-full object-contain"
        ></iframe>
        <div className="absolute top-2 left-2 z-20 bg-black p-1 text-[10px] text-red-500 animate-pulse pointer-events-none">
           LIVE STREAM (YT)
        </div>
      </div>
    );
  }

  // --- RENDEROWANIE TIKTOK ---
  if (state.sourceType === VideoSourceType.TIKTOK) {
    if (!state.remoteUrl) {
      return <EmptyPlaceholder text="WPROWADŹ LINK DO TIKTOKA" />;
    }

    // Wyciągamy Video ID z URL dla klucza
    const tiktokId = state.remoteUrl.split('/').pop() || 'video';

    return (
      <div className="w-full h-full relative bg-black border-4 border-white flex items-center justify-center overflow-auto p-4">
         <div className="text-[10px] text-retro-purple absolute top-2 left-2 z-20 bg-black border border-retro-purple px-1 pointer-events-none">
            TIKTOK MODE (SYNC: URL ONLY)
         </div>
         <blockquote 
            className="tiktok-embed" 
            cite={state.remoteUrl} 
            data-video-id={tiktokId} 
            style={{ maxWidth: '325px', minWidth: '325px' }} 
         >
            <section> 
              <a target="_blank" href={state.remoteUrl} rel="noreferrer">
                {state.remoteUrl}
              </a> 
            </section> 
         </blockquote>
      </div>
    );
  }

  // --- RENDEROWANIE KICK ---
  if (state.sourceType === VideoSourceType.KICK) {
    if (!state.remoteUrl) {
      return <EmptyPlaceholder text="WPROWADŹ KANAŁ KICK" />;
    }

    // remoteUrl przechowuje nazwę kanału
    const kickSrc = `https://player.kick.com/${state.remoteUrl}?autoplay=true&muted=false`;

    return (
      <div className="w-full h-full relative bg-black border-4 border-white">
        <div className="absolute top-2 left-2 z-20 bg-retro-green text-black px-2 py-1 text-[10px] font-bold animate-pulse border-2 border-white pointer-events-none">
           KICK LIVE
        </div>
        <iframe
          src={kickSrc}
          height="100%"
          width="100%"
          title="Kick Video Player"
          frameBorder="0"
          allowFullScreen
          allow="autoplay; fullscreen; picture-in-picture"
          className="w-full h-full"
        />
      </div>
    );
  }

  // --- RENDEROWANIE LOCAL FILE ORAZ GENERIC URL (MP4/WEBM) ---
  const videoSrc = state.sourceType === VideoSourceType.LOCAL ? state.localFileUrl : state.remoteUrl;

  return (
    <div className="w-full h-full relative bg-black border-4 border-white flex flex-col items-center justify-center">
      {videoSrc ? (
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          src={videoSrc}
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
          onEnded={onEnded}
          playsInline
        />
      ) : (
        <div className="text-center p-8 border-2 border-dashed border-gray-700 text-gray-500">
          <p className="mb-4">BRAK PLIKU WIDEO</p>
          <p className="text-[10px]">WYBIERZ PLIK, WKLEJ LINK MP4 LUB KICK/YT</p>
        </div>
      )}
      
      {state.sourceType === VideoSourceType.GENERIC && (
         <div className="absolute top-2 left-2 z-20 bg-black p-1 text-[10px] text-blue-400 pointer-events-none">
           WEB STREAM (MP4)
        </div>
      )}
    </div>
  );
};

// Helper component
const EmptyPlaceholder = ({ text }: { text: string }) => (
  <div className="w-full h-full flex items-center justify-center bg-black border-4 border-white border-dashed text-gray-500">
    <p className="text-center p-4">{text}<br/>ABY ROZPOCZĄĆ</p>
  </div>
);

export default VideoPlayer;
