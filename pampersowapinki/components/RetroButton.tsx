import React from 'react';

interface RetroButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

const RetroButton: React.FC<RetroButtonProps> = ({ children, className = '', variant = 'primary', ...props }) => {
  const baseStyle = "px-4 py-2 border-4 text-xs md:text-sm uppercase tracking-widest transition-transform active:translate-y-1 active:translate-x-1 active:shadow-none font-retro";
  
  let colors = "";
  if (variant === 'primary') {
    colors = "bg-black border-white text-retro-green shadow-retro hover:bg-retro-green hover:text-black";
  } else if (variant === 'secondary') {
    colors = "bg-black border-retro-purple text-retro-purple shadow-retro hover:bg-retro-purple hover:text-white";
  } else if (variant === 'danger') {
    colors = "bg-red-900 border-red-500 text-white shadow-retro hover:bg-red-600";
  }

  return (
    <button className={`${baseStyle} ${colors} ${className}`} {...props}>
      {children}
    </button>
  );
};

export default RetroButton;