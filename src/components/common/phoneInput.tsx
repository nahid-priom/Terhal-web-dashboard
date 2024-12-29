import * as Select from '@radix-ui/react-select';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import React, { useState } from 'react';

const countries = [
  { code: '+1', name: 'United States', flag: '🇺🇸' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  { code: '+49', name: 'Germany', flag: '🇩🇪' },
  { code: '+98', name: 'Iran', flag: '🇮🇷' },
  { code: '+91', name: 'India', flag: '🇮🇳' },
];

interface PhoneInputProps {
  countryCode: string;
  phoneNumber: string;
  onChange: (fullPhone: string) => void;
  errorMessage?: string;
}

const PhoneInput: React.FC<PhoneInputProps> = ({
  countryCode,
  phoneNumber,
  onChange,
  errorMessage,
}) => {
  const [localCountryCode, setLocalCountryCode] = useState(countryCode);
  const [localPhone, setLocalPhone] = useState(phoneNumber);

  const handleCountryChange = (newCode: string) => {
    setLocalCountryCode(newCode);
    onChange(`${newCode}${localPhone}`);
  };

  const handlePhoneChange = (newNumber: string) => {
    const sanitizedNumber = newNumber.replace(/\D/g, ''); // Remove non-numeric characters
    setLocalPhone(sanitizedNumber);
    onChange(`${localCountryCode}${sanitizedNumber}`);
  };

  return (
    <div className="flex w-full items-center overflow-hidden rounded-xl border border-[#5F9AA5] bg-[#F6F6F6]">
      {/* Country Code Selector */}
      <Select.Root value={localCountryCode} onValueChange={handleCountryChange}>
        <Select.Trigger
          className="flex h-14 items-center border-r border-r-[#5F9AA5] bg-[#F6F6F6] px-3 py-2 focus:outline-none"
          aria-label="Country Code"
        >
          <Select.Value>
            {countries.find(c => c.code === localCountryCode)?.flag || '🇺🇸'}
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
          type="tel" // Use 'tel' to ensure numeric keyboard on mobile
          value={localPhone}
          onChange={e => handlePhoneChange(e.target.value)}
          className="peer h-16 w-full bg-transparent px-3 pb-1 pt-6 text-sm font-medium text-[#353535] placeholder:text-transparent focus:outline-none"
          placeholder="Enter your phone number"
        />
        <label
          className="absolute left-3 top-3 text-sm text-gray-500 transition-all duration-200 ease-in-out peer-placeholder-shown:top-5 peer-placeholder-shown:text-gray-400 peer-focus:top-3 peer-focus:text-gray-500"
        >
          Phone Number
        </label>
      </div>
      {errorMessage && <p className="mt-1 text-xs text-red-500">{errorMessage}</p>}
    </div>
  );
};

export default PhoneInput;
