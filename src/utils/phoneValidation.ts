import { parsePhoneNumber as libParsePhoneNumber, isValidPhoneNumber, AsYouType, getCountryCallingCode, CountryCode, getCountries } from 'libphonenumber-js';
import * as Yup from 'yup';

// Define a mapping of country codes to flag emojis
const countryCodeToFlag = (countryCode: string): string => {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
};

// Re-export the parsePhoneNumber function
export const parsePhoneNumber = (phoneNumber: string, defaultCountry?: CountryCode) => {
  return libParsePhoneNumber(phoneNumber, defaultCountry);
};

// Get all countries supported by libphonenumber-js, excluding Israel (IL)
export const allCountries = getCountries()
  .filter(country => country !== 'IL')
  .map(country => {
  return {
    code: country,
    name: new Intl.DisplayNames(['en'], { type: 'region' }).of(country) || country,
    dialCode: `+${getCountryCallingCode(country as CountryCode)}`,
    flag: countryCodeToFlag(country)
  };
  }).sort((a, b) => a.name.localeCompare(b.name));

// Define a list of popular country codes for UI dropdowns (sorted alphabetically)
export const commonCountries = [
  { code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪' },
  { code: 'IR', name: 'Iran', dialCode: '+98', flag: '🇮🇷' },
  { code: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳' },
  { code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷' },
  { code: 'IT', name: 'Italy', dialCode: '+39', flag: '🇮🇹' },
  { code: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦' },
  { code: 'ES', name: 'Spain', dialCode: '+34', flag: '🇪🇸' },
  { code: 'CN', name: 'China', dialCode: '+86', flag: '🇨🇳' },
  { code: 'JP', name: 'Japan', dialCode: '+81', flag: '🇯🇵' },
  { code: 'AE', name: 'UAE', dialCode: '+971', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', dialCode: '+966', flag: '🇸🇦' },
].sort((a, b) => a.name.localeCompare(b.name));

/**
 * Validates a phone number against a specific country code
 * @param phoneNumber - The phone number to validate
 * @param countryCode - ISO 3166-1 alpha-2 country code (e.g., 'US', 'IR')
 * @returns boolean indicating if the phone number is valid
 */
export const validatePhoneNumber = (phoneNumber: string, countryCode: string): boolean => {
  try {
    if (!phoneNumber || !countryCode) return false;
    return isValidPhoneNumber(phoneNumber, countryCode as CountryCode);
  } catch (error) {
    return false;
  }
};

/**
 * Formats a phone number as you type
 * @param phoneNumber - The phone number being entered
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns formatted phone number string
 */
export const formatAsYouType = (phoneNumber: string, countryCode: string): string => {
  return new AsYouType(countryCode as CountryCode).input(phoneNumber);
};

/**
 * Gets international format for a valid phone number
 * @param phoneNumber - The phone number to format
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns formatted international phone number or original input if invalid
 */
export const formatToInternational = (phoneNumber: string, countryCode: string): string => {
  try {
    const parsed = parsePhoneNumber(phoneNumber, countryCode as CountryCode);
    return parsed ? parsed.formatInternational() : phoneNumber;
  } catch (error) {
    return phoneNumber;
  }
};

/**
 * Create a Yup phone validation schema with proper error messages
 * @param t - Translation function
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns Yup validation schema for phone numbers
 */
export const createPhoneValidationSchema = (
  t: (key: string) => string,
  countryCode: string = 'IR' // Default to Iran if not specified
) => {
  return Yup.string()
    .required(t('validationMessages.phoneIsRequired'))
    .test(
      'is-valid-phone',
      t('validationMessages.invalidPhoneNumber'),
      (value) => validatePhoneNumber(value || '', countryCode)
    );
};

/**
 * Gets full phone number with country code
 * @param phoneNumber - The phone number without country code 
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns full phone number with country code
 */
export const getFullPhoneNumber = (phoneNumber: string, countryCode: string): string => {
  // Remove any non-digit characters from phone number
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  const dialCode = `+${getCountryCallingCode(countryCode as CountryCode)}`;
  
  // Check if number already has the country code
  if (cleanNumber.startsWith(dialCode.substring(1))) {
    return `+${cleanNumber}`;
  }
  
  return `${dialCode}${cleanNumber}`;
}; 