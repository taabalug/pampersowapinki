import React from 'react';

interface KickChatProps {
  channel: string;
}

const KickChat: React.FC<KickChatProps> = ({ channel }) => {
  const chatUrl = `https://kick.com/popout/${channel}/chat`;

  return (
    <div className="h-full w-full flex flex-col border-4 border-white bg-black">
      <div className="bg-retro-purple text-white p-2 text-center text-xs border-b-4 border-white">
        CHAT: {channel.toUpperCase()}
      </div>
      <div className="flex-grow relative bg-gray-900">
         {channel ? (
            <iframe 
              src={chatUrl} 
              className="absolute inset-0 w-full h-full"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            />
         ) : (
             <div className="flex items-center justify-center h-full text-xs text-gray-500 p-4 text-center">
                 WPROWADŹ NAZWĘ KANAŁU KICK
             </div>
         )}
      </div>
    </div>
  );
};

export default KickChat;