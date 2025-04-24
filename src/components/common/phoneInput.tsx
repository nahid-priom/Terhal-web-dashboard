import * as Select from '@radix-ui/react-select';
import { ChevronDownIcon, ChevronUpIcon, Search } from 'lucide-react';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { allCountries, commonCountries, formatAsYouType, validatePhoneNumber } from '@/utils/phoneValidation';

interface PhoneInputProps {
  value: string;
  onChange: (value: string, isValid: boolean) => void;
  name?: string;
  errorMessage?: string;
  placeholder?: string;
  defaultCountry?: string;
  required?: boolean;
  showAllCountries?: boolean;
}

const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  name,
  errorMessage,
  placeholder = "Phone Number",
  defaultCountry = "IR", // Default to Iran
  required = false,
  showAllCountries = true,
}) => {
  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [localPhoneNumber, setLocalPhoneNumber] = useState("");
  const [formattedNumber, setFormattedNumber] = useState("");
  const [isValid, setIsValid] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCountries, setFilteredCountries] = useState(showAllCountries ? allCountries : commonCountries);

  // Use refs to track state without triggering re-renders
  const prevValueRef = useRef(value);
  const prevCountryRef = useRef(selectedCountry);
  const isProcessingRef = useRef(false);

  // Initialize component with the provided value
  useEffect(() => {
    if (value && prevValueRef.current !== value && !isProcessingRef.current) {
      setLocalPhoneNumber(value);
      prevValueRef.current = value;

      // Format and validate the initial value
      const formattedValue = formatAsYouType(value, selectedCountry);
      setFormattedNumber(formattedValue);

      const isValidNumber = validatePhoneNumber(value, selectedCountry);
      setIsValid(isValidNumber);
    }
  }, [value, selectedCountry]);

  // Update filtered countries based on search
  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const filtered = (showAllCountries ? allCountries : commonCountries).filter(
        country =>
          country.name.toLowerCase().includes(query) ||
          country.dialCode.includes(query) ||
          country.code.toLowerCase().includes(query)
      );
      setFilteredCountries(filtered);
    } else {
      setFilteredCountries(showAllCountries ? allCountries : commonCountries);
    }
  }, [searchQuery, showAllCountries]);

  // Stable version of the onChange callback that won't change on re-renders
  const handleChange = useCallback((phoneNumber: string, country: string) => {
    // Only proceed if we're not already processing an update
    if (isProcessingRef.current) return;

    try {
      isProcessingRef.current = true;

      // Update the formatted display value
      const formatted = formatAsYouType(phoneNumber, country);
      setFormattedNumber(formatted);

      // Check if the phone number is valid
      const valid = validatePhoneNumber(phoneNumber, country);
      setIsValid(valid);

      // Only call parent onChange if value has actually changed
      if (prevValueRef.current !== phoneNumber) {
        prevValueRef.current = phoneNumber;
        onChange(phoneNumber, valid);
      }
    } finally {
      // Ensure we reset the flag even if there's an error
      setTimeout(() => {
        isProcessingRef.current = false;
      }, 0);
    }
  }, [onChange]);

  // Handle user input changes
  const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    // Allow only numeric input and some formatting characters
    const sanitizedValue = newValue.replace(/[^\d+\s()-]/g, '');

    if (sanitizedValue !== localPhoneNumber) {
      setLocalPhoneNumber(sanitizedValue);
      handleChange(sanitizedValue, selectedCountry);
    }
  };

  // Handle country selection changes
  const handleCountryChange = (newCountry: string) => {
    if (newCountry !== selectedCountry && !isProcessingRef.current) {
      setSelectedCountry(newCountry);
      prevCountryRef.current = newCountry;

      // Update validation and formatting when country changes
      handleChange(localPhoneNumber, newCountry);
    }
  };

  // Handle search input changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Helper to get country flag icon
  const getCountryFlag = (code: string) => {
    const country = (showAllCountries ? allCountries : commonCountries).find(c => c.code === code);
    return country?.flag || "🌐";
  };



  return (
    <div className="flex flex-col w-full">
      <div className={`flex w-full items-center overflow-hidden rounded-xl border ${errorMessage ? 'border-red-500' : 'border-[#5F9AA5]'} bg-[#F6F6F6]`}>
        {/* Country Code Selector */}
        <Select.Root value={selectedCountry} onValueChange={handleCountryChange}>
          <Select.Trigger
            className="flex h-14 items-center border-r border-r-[#5F9AA5] bg-[#F6F6F6] px-3 py-2 focus:outline-none"
            aria-label="Country Code"
          >
            <Select.Value>
              {getCountryFlag(selectedCountry)}
            </Select.Value>
            <Select.Icon className="ml-2">
              <ChevronDownIcon />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content className="z-50 border bg-white shadow-md" position="popper" sideOffset={5}>
              <div className="sticky top-0 z-10 bg-white p-2 shadow-sm">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search countries..."
                    className="w-full rounded-md border border-gray-200 py-2 pl-8 pr-3 text-sm"
                  />
                </div>
              </div>
              <Select.ScrollUpButton className="flex items-center justify-center py-2">
                <ChevronUpIcon />
              </Select.ScrollUpButton>
              <Select.Viewport className="max-h-[300px] overflow-auto p-2">
                {filteredCountries.length === 0 ? (
                  <div className="p-2 text-center text-sm text-gray-500">No countries found</div>
                ) : (
                  filteredCountries.map(country => (
                    <Select.Item
                      key={country.code}
                      value={country.code}
                      className="flex cursor-pointer items-center px-3 py-2 hover:bg-gray-100"
                    >
                      <span className="mr-2 text-xl">{country.flag}</span>
                      <Select.ItemText>
                        {country.dialCode}
                        {' '}
                        -
                        {country.name}
                      </Select.ItemText>
                    </Select.Item>
                  ))
                )}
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
            type="tel"
            name={name}
            value={formattedNumber}
            onChange={handlePhoneInputChange}
            required={required}
            className="peer h-16 w-full bg-transparent px-3 pb-1 pt-6 text-sm font-medium text-[#353535] placeholder:text-transparent focus:outline-none"
            placeholder={placeholder}
          />
          <label
            className="absolute left-3 top-3 text-sm text-gray-500 transition-all duration-200 ease-in-out peer-placeholder-shown:top-5 peer-placeholder-shown:text-gray-400 peer-focus:top-3 peer-focus:text-gray-500"
          >
            {placeholder}
          </label>
        </div>
      </div>

      {errorMessage && (
        <p className="mt-1 text-xs text-red-500">{errorMessage}</p>
      )}

      {/* Optional validation indicator */}
      {localPhoneNumber && !errorMessage && (
        <div className={`mt-1 text-xs ${isValid ? 'text-green-500' : 'text-amber-600'}`}>
          {isValid ? 'Valid phone number' : 'Please enter a valid phone number'}
        </div>
      )}


    </div>
  );
};

export default PhoneInput;
