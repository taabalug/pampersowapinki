import React from 'react';

interface RetroInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const RetroInput: React.FC<RetroInputProps> = ({ label, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      {label && <label className="text-xs uppercase text-retro-green mb-1">{label}</label>}
      <input 
        className={`bg-black border-4 border-white text-white p-3 font-retro text-xs focus:outline-none focus:border-retro-green placeholder-gray-600 ${className}`}
        {...props}
      />
    </div>
  );
};

export default RetroInput;