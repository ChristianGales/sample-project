"use client";
import React, { useState, useEffect } from 'react';

interface Item {
  label: string;
}

interface SearchComboBoxProps {
  items: Item[];
  onSelect: (item: Item) => void;
  value: string; // Ensure value is string
  onChange: (value: string) => void;
}

const SearchComboBox: React.FC<SearchComboBoxProps> = ({ items, onSelect, value, onChange }) => {
  const [query, setQuery] = useState(value);  // Initialize query with value
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);

  useEffect(() => {
    // When value changes, reset query to reflect the new value
    setQuery(value);
  }, [value]); // This effect runs whenever `value` prop changes

  useEffect(() => {
    if (query) {
      const filtered = items.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()) && item.label !== query
      );
      setFilteredItems(filtered);
    } else {
      setFilteredItems(items.filter(item => item.label !== query));
    }
  }, [query, items]);

  const handleSelect = (item: Item) => {
    setQuery(item.label);
    setIsDropdownVisible(false);
    onSelect(item);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setIsDropdownVisible(true);
    onChange(e.target.value); // Notify parent component of change
  };

  const handleInputFocus = () => {
    setIsDropdownVisible(true);
  };

  const handleInputBlur = () => {
    setTimeout(() => setIsDropdownVisible(false), 200);
  };

  return (
    <div style={{ position: 'relative' }}>
      <input
        type="text"
        value={query} // Bind to query state
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        placeholder="Search..."
        className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-3 py-2 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:bg-form-input dark:text-white"
      />
      {isDropdownVisible && filteredItems.length > 0 && (
        <ul
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            maxHeight: '200px',
            overflowY: 'auto',
            backgroundColor: '#fff',
            border: '1px solid #ccc',
            borderRadius: '4px',
            margin: 0,
            padding: 0,
            paddingLeft: '16px',
            listStyle: 'none',
            zIndex: 1000,
          }}
        >
          {filteredItems.map((item, index) => (
            <li
              key={index}
              onClick={() => handleSelect(item)}
              style={{
                padding: '1px',
                cursor: 'pointer',
              }}
            >
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchComboBox;
