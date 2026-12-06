import React, { useState } from 'react';

interface AppLogoProps {
  logo?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({ logo, size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm' ? 'w-8 h-8' :
    size === 'lg' ? 'w-12 h-12' :
    'w-10 h-10';

  const src = logo && (logo.startsWith('/') || logo.startsWith('http') || logo.startsWith('data:'))
    ? logo
    : '/assets/mg_travels_logo.png';

  if (imgError) {
    return (
      <div className={`${dims} rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-white font-bold flex items-center justify-center shadow-sm shrink-0 text-xs ${className}`}>
        MG
      </div>
    );
  }

  return (
    <img
      src={src}
      alt="MG TRAVELS Logo"
      onError={() => setImgError(true)}
      className={`${dims} rounded-full object-cover shadow-sm shrink-0 bg-white ${className}`}
    />
  );
};
