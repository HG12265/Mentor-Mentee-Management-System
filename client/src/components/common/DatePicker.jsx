import React, { forwardRef } from 'react';
import { Calendar } from 'lucide-react';

export const DatePicker = forwardRef(({
  label,
  error,
  className = '',
  id,
  ...props
}, ref) => {
  const dateId = id || props.name;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={dateId} className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative rounded-md shadow-2xs">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <Calendar className="h-4 w-4" />
        </div>
        <input
          ref={ref}
          id={dateId}
          type="date"
          className={`block w-full rounded-lg border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 pl-9 pr-3 py-2 ${
            error
              ? 'border-rose-300 text-rose-900 bg-rose-50/20'
              : 'border-slate-300 text-slate-900 bg-white'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-rose-600 font-medium">{error}</p>}
    </div>
  );
});

DatePicker.displayName = 'DatePicker';
