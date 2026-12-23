import React from 'react';

interface Option<T> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string | number> {
  value: T;
  onChange: (v: T) => void;
  options: Option<T>[];
  disabled?: boolean;
}

export function Segmented<T extends string | number>({ value, onChange, options, disabled }: SegmentedProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            type="button"
            key={String(o.value)}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={`flex-1 min-w-[88px] rounded-lg border-2 px-3 py-2 text-sm font-semibold transition-all disabled:opacity-50 ${
              active
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-300'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}