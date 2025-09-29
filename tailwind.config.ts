import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // fontFamily: {
      //   sans: ['Inter', 'sans-serif'], // Custom font
      //   serif: ['Merriweather', 'serif'],
      // },
      fontFamily: {
        'arabic': ['Arabic-Light', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
        'arabic-bold': ['Arabic-Bold', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
        'arabic-medium': ['Arabic-Medium', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
        'english': ['English-Light', 'Helvetica Neue', 'Arial', 'sans-serif'],
        'english-bold': ['English-Bold', 'Helvetica Neue', 'Arial', 'sans-serif'],
        'english-medium': ['English-Medium', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      fontSize: {
        'xxs': ['10px', '12px'],
        'xs': ['12px', '18px'],
        'sm': ['14px', '20px'],
        'md': ['16px', '22px'],
        'lg': '18px',
        'xl': '20px',
        '2xl': '24px',
        '3xl': '28px',
      },
      colors: {
        'base': {
          white: '#FFFFFF',
          black: '#000000',
        },
        'primary': {
          50: '#F2F9F9',
          100: '#DDEDF0',
          200: '#BFDDE2',
          300: '#7EB9C4',
          400: '#5F9AA5',
          hover: '#F9FAFB',
        },
        'secondary': {
          500: '#344054',
        },
        'text': {
          primary: {
            900: '#101828',
          },
        },
        'gray': {
          50: '#F6F6F6',
          100: '#E7E7E7',
          200: '#D1D1D1',
          300: '#888888',
          400: '#5D5D5D',
          500: '#3D3D3D',
        },
        'background': 'var(--background)',
        'foreground': 'var(--foreground)',
        '122': {
          50: 'var(--csk-122-50)',
          500: 'var(--csk-122-500)',
          950: 'var(--csk-122-950)',
          100: 'var(--csk-122-100)',
          200: 'var(--csk-122-200)',
          300: 'var(--csk-122-300)',
          400: 'var(--csk-122-400)',
          600: 'var(--csk-122-600)',
          700: 'var(--csk-122-700)',
          800: 'var(--csk-122-800)',
          900: 'var(--csk-122-900)',
        },
        'e26': {
          50: 'var(--csk-e26-50)',
          500: 'var(--csk-e26-500)',
          950: 'var(--csk-e26-950)',
          100: 'var(--csk-e26-100)',
          200: 'var(--csk-e26-200)',
          300: 'var(--csk-e26-300)',
          400: 'var(--csk-e26-400)',
          600: 'var(--csk-e26-600)',
          700: 'var(--csk-e26-700)',
          800: 'var(--csk-e26-800)',
          900: 'var(--csk-e26-900)',
        },
        '7cb': {
          50: 'var(--csk-7cb-50)',
          500: 'var(--csk-7cb-500)',
          950: 'var(--csk-7cb-950)',
          100: 'var(--csk-7cb-100)',
          200: 'var(--csk-7cb-200)',
          300: 'var(--csk-7cb-300)',
          400: 'var(--csk-7cb-400)',
          600: 'var(--csk-7cb-600)',
          700: 'var(--csk-7cb-700)',
          800: 'var(--csk-7cb-800)',
          900: 'var(--csk-7cb-900)',
        },
        destructive: {
          DEFAULT: '#ef4444',
          foreground: '#ffffff',
        },
      },
    },
  },
  plugins: [
    require('tailwindcss-rtl'),
  ],
} satisfies Config;
