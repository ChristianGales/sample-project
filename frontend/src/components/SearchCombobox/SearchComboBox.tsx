"use client";
import React, { useState, useEffect } from 'react';

interface Item {
  id: string;
  amount: string;
  label: string;
}

interface SearchComboBoxProps {
  items: Item[];
  onSelect: (item: Item) => void;
  value: boolean;
  onChange: (value: string) => void; 
}

const SearchComboBox: React.FC<SearchComboBoxProps> = ({ items,  onSelect, value}) => {
  const [query, setQuery] = useState('');
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [newValue, setNewValue] = useState<boolean>(value);

  useEffect(() => {
    if (query) {
      const filtered = items.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()) && item.label !== query
      );
      setFilteredItems(filtered);
    } else {
      setFilteredItems(items.filter(item => item.label !== query));
    }
    //setNewValue(value)
    if(value == true)
      {
        setQuery("");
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
        value={query}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        placeholder="Search..."
        className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5 py-3 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
      />
      {isDropdownVisible && filteredItems.length > 0 && (
        <ul style={{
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
        }}>
          {filteredItems.map((item) => (
            <li
              key={item.id}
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
