import * as Select from '@radix-ui/react-select';
import { ChevronDownIcon, ChevronUpIcon, Search } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import {
  allCountries,
  commonCountries,
  validatePhoneNumber,
  parsePhoneNumber
} from '@/utils/phoneValidation';
import { useTranslations } from 'next-intl';

interface PhoneInputProps {
  value: string;
  onChange: (value: string, isValid: boolean) => void;
  name?: string;
  errorMessage?: string;
  placeholder?: string;
  defaultCountry?: string;
  required?: boolean;
  showAllCountries?: boolean;
  className?: string;
}

const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  name,
  errorMessage,
  placeholder = 'Phone Number',
  defaultCountry = 'KW',
  required = false,
  showAllCountries = true
}) => {
  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [subscriber, setSubscriber] = useState(''); // everything *after* "+XX "
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCountries, setFilteredCountries] = useState(
    showAllCountries ? allCountries : commonCountries
  );
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  // Function to set country by dial code
  const setCountryByDialCode = (dialCode: string) => {
    // Remove + if present
    const cleanDialCode = dialCode.startsWith('+') ? dialCode.substring(1) : dialCode;

    // Find the country with matching dial code
    const countryList = showAllCountries ? allCountries : commonCountries;
    const foundCountry = countryList.find(c => c.dialCode === `+${cleanDialCode}` ||
      c.dialCode.replace('+', '') === cleanDialCode);

    if (foundCountry && foundCountry.code !== selectedCountry) {
      setSelectedCountry(foundCountry.code);
      return true;
    }
    return false;
  };

  // Compute the current prefix from the selected country
  const countryList = showAllCountries ? allCountries : commonCountries;
  const countryObj = countryList.find(c => c.code === selectedCountry);
  const prefix = countryObj?.dialCode ? `${countryObj.dialCode}` : '';

  // Initialize with defaultCountry
  useEffect(() => {
    if (defaultCountry && !selectedCountry) {
      setSelectedCountry(defaultCountry);
    }
  }, [defaultCountry]);

  // Detect country from phone number when value changes
  useEffect(() => {
    // Skip this effect if the value is empty or if we're in the first render
    if (!value || !value.startsWith('+') || value.length <= 3) return;

    console.log('PhoneInput received value:', value);
    try {
      // Try to parse the phone number to get country
      const parsedNumber = parsePhoneNumber(value);
      console.log('PhoneInput parsed number:', parsedNumber);
      if (parsedNumber && parsedNumber.country) {
        console.log('PhoneInput detected country:', parsedNumber.country);
        // Update country if it has changed and is allowed
        if (parsedNumber.country !== 'IL' && parsedNumber.country !== selectedCountry) {
          setSelectedCountry(parsedNumber.country);
        }

        // Always update the subscriber part if we have a national number
        if (parsedNumber.nationalNumber) {
          console.log('PhoneInput setting subscriber:', parsedNumber.nationalNumber);
          setSubscriber(parsedNumber.nationalNumber);
        }
      }
    } catch (error) {
      // If parsing fails, keep the current selectedCountry
      console.debug('Could not detect country from phone number:', error);
    }
  }, [value]); // Remove selectedCountry from dependencies to prevent loops

  // 1) Initialize subscriber whenever the external `value` or prefix changes.
  useEffect(() => {
    // Skip if no value or prefix is empty
    if (!value || !prefix) return;

    console.log('PhoneInput initializing subscriber - value:', value, 'prefix:', prefix);
    // Prevent unnecessary updates that can cause loops
    const newSubscriber = value.startsWith(prefix) ? value.slice(prefix.length) : '';
    console.log('PhoneInput calculated newSubscriber:', newSubscriber);

    // Only update if there's an actual change
    if (newSubscriber !== subscriber) {
      console.log('PhoneInput setting subscriber to:', newSubscriber);
      setSubscriber(newSubscriber);
    }
  }, [value, prefix]);

  // 2) Whenever prefix or subscriber changes, inform parent
  // Store the last value to avoid unnecessary updates
  const lastValueRef = useRef('');

  useEffect(() => {
    const full = prefix + subscriber;

    // Skip if full value is unchanged or empty
    if (full === lastValueRef.current || !full) return;

    // Update the reference for next time
    lastValueRef.current = full;

    const valid = validatePhoneNumber(full, selectedCountry);
    onChange(full, valid);
  }, [prefix, subscriber, selectedCountry]);

  // 3) Handle typing in the input—never allow more than one prefix
  const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isTouched) setIsTouched(true);

    let val = e.target.value;
    let rest: string;

    // Check if user is typing a country code (starting with +)
    if (val.startsWith('+') && val !== prefix && val.length <= 5) {
      // Attempt to set country by dial code directly
      if (setCountryByDialCode(val)) {
        // Successfully set country, don't modify input further
        return;
      }
    }

    if (val.startsWith(prefix)) {
      // drop exactly one prefix
      rest = val.slice(prefix.length);
    } else {
      // remove any odd leading +, digits or spaces up to first non-digit
      rest = val.replace(/^[+\d\s]*/, '');
    }

    setSubscriber(rest);

    // Try to detect country from the full value (including prefix)
    const fullValue = prefix + rest;
    if (fullValue.startsWith('+') && fullValue.length > 3) {
      try {
        const parsedNumber = parsePhoneNumber(fullValue);
        if (
          parsedNumber &&
          parsedNumber.country &&
          parsedNumber.country !== 'IL' &&
          parsedNumber.country !== selectedCountry
        ) {
          setSelectedCountry(parsedNumber.country);
        }
      } catch (error) {
        // Ignore parsing errors during typing
      }
    }
  };

  // 4) When user picks a new country, reset subscriber and focus
  const handleCountryChange = (newCode: string) => {
    if (newCode === selectedCountry) return;

    // Update the country and clear subscriber
    setSelectedCountry(newCode);
    setSubscriber('');

    // Get the new prefix
    const newPrefix = countryList.find(c => c.code === newCode)?.dialCode || '';

    // Update our reference to avoid triggering the effect twice
    lastValueRef.current = newPrefix;

    // Inform parent about the change 
    onChange(newPrefix, false);

    // Focus the input field
    setTimeout(() => phoneInputRef.current?.focus(), 0);
  };

  // 5) Filter country list on search term
  useEffect(() => {
    const source = showAllCountries ? allCountries : commonCountries;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      setFilteredCountries(
        source.filter(c =>
          c.name.toLowerCase().includes(q) ||
          c.dialCode.includes(q) ||
          c.code.toLowerCase().includes(q)
        )
      );
    } else {
      setFilteredCountries(source);
    }
  }, [searchQuery, showAllCountries]);

  // Handle search input changes - prevent event propagation
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };

  // Track when dropdown opens and closes
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      // Clear search when opening
      setSearchQuery('');
      setFilteredCountries(showAllCountries ? allCountries : commonCountries);
    }
  };

  // Focus search input when dropdown is open
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      const focusSearch = () => searchInputRef.current?.focus();
      // Focus immediately and after a delay to handle race conditions
      focusSearch();
      const timer = setTimeout(focusSearch, 10);
      return () => clearTimeout(timer);
    }
    return undefined; // Explicitly return undefined when no cleanup is needed
  }, [isOpen, searchQuery]); // Re-run when searchQuery changes too

  const t = useTranslations('translations');
  return (
    <div className="flex flex-col w-full">
      <div className={`flex ltr:flex-row rtl:flex-row-reverse w-full items-center overflow-hidden rounded-xl border ${errorMessage ? 'border-red-500' : 'border-[#5F9AA5]'
        } bg-[#F6F6F6]`}>
        {/* Country selector */}
        <Select.Root value={selectedCountry} onValueChange={handleCountryChange} onOpenChange={handleOpenChange}>
          <Select.Trigger
            className="flex h-14 items-center border-r border-r-[#5F9AA5] bg-[#F6F6F6] px-3 py-2 focus:outline-none"
            aria-label="Country Code"
          >
            <Select.Value>{countryObj?.flag || '🌐'}</Select.Value>
            <Select.Icon className="ml-2"><ChevronDownIcon /></Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content
              className="z-[9999] border bg-white shadow-md"
              position="popper"
              sideOffset={5}
              onCloseAutoFocus={(e) => {
                // Prevent automatic focus back to trigger when closing
                e.preventDefault();
              }}
            >
              <div
                className="sticky top-0 z-[9999] bg-white p-2 shadow-sm"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchInputChange}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    placeholder="Search countries..."
                    className="w-full rounded-md border border-gray-200 py-2 pl-8 pr-3 text-sm"
                    autoFocus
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
                  filteredCountries.map(c => (
                    <Select.Item
                      key={c.code}
                      value={c.code}
                      className="flex cursor-pointer items-center px-3 py-2 hover:bg-gray-100"
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      <span className="mr-2 text-xl">{c.flag}</span>
                      <Select.ItemText>{c.dialCode} — {c.name}</Select.ItemText>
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

        {/* Phone input */}
        <div className="relative w-full">
          <input
            ref={phoneInputRef}
            type="tel"
            name={name}
            value={prefix + subscriber}
            onChange={handlePhoneInputChange}
            onFocus={() => {
              if (!isTouched) setIsTouched(true);
            }}
            onPaste={(e) => {
              if (!isTouched) setIsTouched(true);
              const pastedText = e.clipboardData.getData('text');

              // If pasting a full phone number with country code
              if (pastedText.startsWith('+')) {
                try {
                  const parsedNumber = parsePhoneNumber(pastedText);
                  if (parsedNumber && parsedNumber.country && parsedNumber.country !== 'IL') {
                    e.preventDefault(); // Prevent default paste
                    setSelectedCountry(parsedNumber.country);
                    // Set the national part only
                    if (parsedNumber.nationalNumber) {
                      setSubscriber(parsedNumber.nationalNumber);
                    }
                  }
                } catch (error) {
                  // If parsing fails, let the regular paste behavior happen
                }
              }
            }}
            placeholder={placeholder}
            required={required}
            className="
              peer h-16 w-full bg-transparent px-3 pb-1 pt-6 text-sm font-medium
              text-[#353535] placeholder:text-transparent focus:outline-none
              rtl:font-['GOTHAM'] rtl:text-right
            "
          />
          <label className="
            absolute ltr:left-3 rtl:right-3 top-3 text-sm text-gray-500 transition-all duration-200 ease-in-out
            peer-placeholder-shown:top-5 peer-placeholder-shown:text-gray-400
            peer-focus:top-3 peer-focus:text-gray-500
          ">
            {placeholder}
          </label>
        </div>
      </div>

      {errorMessage && <p className="mt-1 text-xs text-red-500">{errorMessage}</p>}

      {/* Validation hint - only show after field has been touched */}
      {subscriber && isTouched && !errorMessage && (
        <div className={`mt-1 text-xs ${validatePhoneNumber(prefix + subscriber, selectedCountry)
          ? 'text-green-500' : 'text-amber-600'
          }`}>
          {validatePhoneNumber(prefix + subscriber, selectedCountry)
            ? t('validationMessages.validPhoneNumber') : t('validationMessages.invalidPhoneNumberText')}
        </div>
      )}
    </div>
  );
};

export default PhoneInput;
