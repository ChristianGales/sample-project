// components/MonthSelect.tsx
import React, { useState } from 'react';
import { SlArrowDown } from "react-icons/sl";
interface MonthSelectProps {
  onSelect: (monthNumber: string) => void;
}

const months = [
  { name: 'January', value: '01' },
  { name: 'February', value: '02' },
  { name: 'March', value: '03' },
  { name: 'April', value: '04' },
  { name: 'May', value: '05' },
  { name: 'June', value: '06' },
  { name: 'July', value: '07' },
  { name: 'August', value: '08' },
  { name: 'September', value: '09' },
  { name: 'October', value: '10' },
  { name: 'November', value: '11' },
  { name: 'December', value: '12' },
];

const MonthSelect: React.FC<MonthSelectProps> = ({ onSelect }) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    setSelectedMonth(selectedValue);
    onSelect(selectedValue);
  };

  return (
    <div className=" relative">
      <select
        id="month-select"
        value={selectedMonth}
        onChange={handleSelectChange}
        className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5 py-3 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:bg-form-input dark:text-white appearance-none"
        size={isFocused ? 5 : 1} // Expands to 5 rows when focused
        style={{
          backgroundImage: 'none', // Remove the native arrow
        }}
      >
        <option value="">Select a month</option>
        {months.map((month, index) => (
          <option key={index} value={month.value}>
            {month.name}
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

export default MonthSelect;
