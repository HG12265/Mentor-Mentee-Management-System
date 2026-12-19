import React, { useState } from 'react';

export const Avatar = ({
  name = 'User',
  src = null,
  size = 'md',
  className = ''
}) => {
  const [hasError, setHasError] = useState(false);

  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base'
  };

  if (src && !hasError) {
    let fullSrc = src;
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/mentor')) {
      if (src.startsWith('/') && !src.startsWith('/mentor')) {
        fullSrc = `/mentor${src}`;
      }
    }

    return (
      <img
        src={fullSrc}
        alt={name}
        onError={() => setHasError(true)}
        className={`rounded-full object-cover border border-slate-200 ${sizes[size]} ${className}`}
      />
    );
  }

  return (
    <div className={`rounded-full bg-brand-100 text-brand-700 font-semibold flex items-center justify-center border border-brand-200 shadow-2xs ${sizes[size]} ${className}`}>
      {initials}
    </div>
  );
};
