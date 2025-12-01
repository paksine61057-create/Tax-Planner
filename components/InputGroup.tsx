import React from 'react';

interface InputGroupProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  icon?: React.ReactNode;
  max?: number;
  suffix?: string;
  description?: string;
  disabled?: boolean;
}

export const InputGroup: React.FC<InputGroupProps> = ({ 
  label, value, onChange, icon, max, suffix = 'บาท', description, disabled = false 
}) => {
  return (
    <div className={`mb-4 ${disabled ? 'opacity-50' : ''}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
        {icon && <span className="text-tax-600">{icon}</span>}
        {label}
      </label>
      <div className="relative rounded-md shadow-sm">
        <input
          type="number"
          value={value === 0 ? '' : value}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            if (isNaN(val)) onChange(0);
            else onChange(val);
          }}
          disabled={disabled}
          className="block w-full rounded-md border-gray-300 pl-3 pr-12 py-2 focus:border-tax-500 focus:ring-tax-500 sm:text-sm border transition-colors"
          placeholder="0"
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <span className="text-gray-500 sm:text-sm">{suffix}</span>
        </div>
      </div>
      {description && <p className="mt-1 text-xs text-gray-500">{description}</p>}
    </div>
  );
};