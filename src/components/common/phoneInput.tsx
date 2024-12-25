import * as Select from '@radix-ui/react-select';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import React, { useState } from 'react';

import { cn } from '@/libs/utils';

// Add flags using emoji or external assets
const countries = [
  { code: '+1', name: 'United States', flag: '🇺🇸' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  { code: '+49', name: 'Germany', flag: '🇩🇪' },
  { code: '+98', name: 'Iran', flag: '🇮🇷' },
  { code: '+91', name: 'India', flag: '🇮🇳' },
];

const PhoneInput: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState<any>(countries[0]);
  const [phoneNumber, setPhoneNumber] = useState('');

  return (
    <div className="flex w-full items-center overflow-hidden rounded-xl border border-[#5F9AA5] bg-[#F6F6F6]">
      {/* Country Code Selector */}
      <Select.Root
        value={selectedCountry.code}
        onValueChange={(value) => {
          const country = countries.find(c => c.code === value);
          if (country) { setSelectedCountry(country); }
        }}
      >
        <Select.Trigger
          className="flex h-14 items-center border-r border-r-[#5F9AA5] bg-[#F6F6F6] px-3 py-2 focus:outline-none"
          aria-label="Country Code"
        >
          <Select.Value aria-label={selectedCountry.flag}>
            {selectedCountry.flag}
          </Select.Value>
          <Select.Icon className="ml-2">
            <ChevronDownIcon />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content className="border bg-white shadow-md">
            <Select.ScrollUpButton className="flex items-center justify-center py-2">
              <ChevronUpIcon />
            </Select.ScrollUpButton>
            <Select.Viewport className="p-2">
              {countries.map(country => (
                <Select.Item
                  key={country.code}
                  value={country.code}
                  className="flex cursor-pointer items-center px-3 py-2 hover:bg-gray-100"
                >
                  <span className="mr-2 text-xl">{country.flag}</span>
                  <Select.ItemText>
                    {country.code}
                    {' '}
                    -
                    {country.name}
                  </Select.ItemText>
                </Select.Item>
              ))}
            </Select.Viewport>
            <Select.ScrollDownButton className="flex items-center justify-center py-2">
              <ChevronDownIcon />
            </Select.ScrollDownButton>
          </Select.Content>
        </Select.Portal>
      </Select.Root>

      {/* Phone Number Input */}
      <div className="relative w-full">
        <input
          type="text"
          value={phoneNumber}
          onChange={e => setPhoneNumber(e.target.value)}
          className={cn(
            'peer font-medium h-16 w-full text-[#353535] border-input bg-transparent px-3 pt-6 pb-1 text-sm placeholder-transparent focus:outline-none focus:border-ring focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          )}
          placeholder=""
        />
        <label
          className={cn(
            'font-normal rtl:right-3 ltr:left-3 absolute text-xs top-3 text-muted-foreground transition-all duration-200 ease-in-out text-[#888888]',
            'peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-muted-foreground',
            'peer-focus:top-3 peer-focus:text-xs peer-focus:text-ring',
            'peer:not(:placeholder-shown):top-3 peer:not(:placeholder-shown):text-xs',
          )}
        >
          Phone
        </label>
      </div>
    </div>
  );
};
export default PhoneInput;
