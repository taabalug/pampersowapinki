import React from 'react';

interface RetroVolumeProps {
  volume: number;
  onChange: (newVolume: number) => void;
}

const RetroVolume: React.FC<RetroVolumeProps> = ({ volume, onChange }) => {
  const maxBars = 10;
  // Oblicz ile "kresek" powinno być wypełnionych (np. 50% = 5 kresek)
  const activeBars = Math.ceil((volume / 100) * maxBars);

  const handleClick = (index: number) => {
    // Każdy blok to 10%
    const newVolume = (index + 1) * 10;
    onChange(newVolume);
  };

  return (
    <div className="flex flex-col gap-1 select-none">
      <div className="flex justify-between items-end mb-1">
        <span className="text-[10px] text-retro-white">HP/VOL</span>
        <span className="text-[10px] text-retro-green">{volume}%</span>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: maxBars }).map((_, i) => {
          const isActive = i < activeBars;
          return (
            <div
              key={i}
              onClick={() => handleClick(i)}
              className={`
                w-3 h-6 md:w-4 md:h-8 cursor-pointer border-2 border-transparent hover:border-white transition-all
                ${isActive ? 'bg-retro-green shadow-[0_0_10px_#39ff14]' : 'bg-gray-800'}
              `}
              title={`Ustaw głośność na ${(i + 1) * 10}%`}
            >
              {/* Opcjonalny efekt "połysku" na pasku życia */}
              {isActive && <div className="w-full h-[2px] bg-white opacity-50 mt-1"></div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RetroVolume;