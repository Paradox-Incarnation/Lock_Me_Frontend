import React from 'react';

export const Marquee = ({ text }) => {
  return (
    <div className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
        <div className="marquee inline-block">
          <span className="text-[15vw] font-black text-white/5 leading-none" style={{ fontFamily: 'Outfit, sans-serif' }}>
            {text} {text} {text} {text}
          </span>
        </div>
      </div>
    </div>
  );
};