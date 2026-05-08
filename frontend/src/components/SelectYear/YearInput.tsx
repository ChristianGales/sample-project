import React, { useState } from 'react';
import { SlArrowDown } from "react-icons/sl";

interface YearInputProps {
  label?: string;
  minYear?: number;
  value?: string;
  onChange?: (year: string) => void;
}

const YearInput: React.FC<YearInputProps> = ({
  label = 'Year',
  minYear = 1900,
  value,
  onChange,
}) => {
  const currentYear = new Date().getFullYear();
  const maxYear = currentYear + 1;
  const [isFocused, setIsFocused] = useState(false);

  const years = [];
  for (let i = maxYear; i >= minYear; i--) {
    years.push(i);
  }

  return (
    <div className="relative">
      
      <select
        id="year-select"
        value={value ?? ''}
        onChange={(e) => onChange?.(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5 py-3 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:bg-form-input dark:text-white appearance-none"
        size={isFocused ? 5 : 1} // Expands to 5 rows when focused
        style={{
          backgroundImage: 'none', // Remove the native arrow
        }}
      >
        <option value="" disabled>Select a year</option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
      {!isFocused && ( // Conditionally render the arrow when not focused
        <span className="absolute right-4 top-[24px] z-10 -translate-y-1/2 pointer-events-none">
          <SlArrowDown />
        </span>
      )}
    </div>
  );
};

export default YearInput;
