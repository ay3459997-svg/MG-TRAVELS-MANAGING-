import React, { useState, useEffect } from 'react';
import { Car } from 'lucide-react';

interface VehicleVisualProps {
  imageUrl?: string;
  category: string;
  name: string;
  compact?: boolean;
}

export const VehicleVisual: React.FC<VehicleVisualProps> = ({ imageUrl, category, name, compact = false }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={name}
        onError={() => setFailed(true)}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    );
  }

  const accentColor =
    category === 'SUV' ? '#2563EB' :
    category === 'Sedan' ? '#0EA5E9' :
    category === 'Luxury' ? '#4F46E5' :
    category === 'Tempo Traveller' ? '#059669' :
    '#3B82F6';

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-100 via-blue-50/70 to-slate-200 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:16px_16px]" />
      {compact ? (
        <Car className="w-6 h-6 text-blue-600 dark:text-blue-400 relative z-10" />
      ) : (
        <svg viewBox="0 0 220 90" className="w-44 h-20 relative z-10 drop-shadow-sm" fill="none" aria-hidden="true">
          <ellipse cx="110" cy="76" rx="82" ry="6" fill="rgba(15,23,42,0.12)" />
          {category === 'Tempo Traveller' ? (
            <>
              <rect x="28" y="20" width="160" height="44" rx="10" fill={accentColor} />
              <rect x="38" y="27" width="32" height="16" rx="3" fill="#E0F2FE" />
              <rect x="76" y="27" width="32" height="16" rx="3" fill="#E0F2FE" />
              <rect x="114" y="27" width="32" height="16" rx="3" fill="#E0F2FE" />
              <path d="M152 27H175L184 43H152V27Z" fill="#E0F2FE" />
            </>
          ) : category === 'SUV' ? (
            <>
              <path d="M28 52C28 45 34 40 42 39L64 23C69 19 76 17 84 17H134C144 17 153 22 159 31L186 38C194 40 198 46 198 54V63H28V52Z" fill={accentColor} />
              <path d="M68 25H106V38H52L68 25Z" fill="#E0F2FE" />
              <path d="M112 25H133C141 25 147 29 152 38H112V25Z" fill="#E0F2FE" />
            </>
          ) : (
            <>
              <path d="M24 54C24 47 30 42 38 40L66 24C73 20 82 18 92 18H132C142 18 151 22 158 30L188 39C196 41 200 47 200 55V63H24V54Z" fill={accentColor} />
              <path d="M71 25H107V39H51L71 25Z" fill="#E0F2FE" />
              <path d="M113 25H131C140 25 147 29 152 39H113V25Z" fill="#E0F2FE" />
            </>
          )}
          <circle cx="62" cy="64" r="12" fill="#0F172A" />
          <circle cx="62" cy="64" r="5" fill="#CBD5E1" />
          <circle cx="162" cy="64" r="12" fill="#0F172A" />
          <circle cx="162" cy="64" r="5" fill="#CBD5E1" />
        </svg>
      )}
    </div>
  );
};
