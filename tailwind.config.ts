import type { Config } from 'tailwindcss';

export default {
    darkMode: ['class'],
    content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
  	extend: {
  		fontFamily: {
  			arabic: [
  				'Arabic-Light',
  				'Segoe UI',
  				'Tahoma',
  				'Arial',
  				'sans-serif'
  			],
  			'arabic-bold': [
  				'Arabic-Bold',
  				'Segoe UI',
  				'Tahoma',
  				'Arial',
  				'sans-serif'
  			],
  			'arabic-medium': [
  				'Arabic-Medium',
  				'Segoe UI',
  				'Tahoma',
  				'Arial',
  				'sans-serif'
  			],
  			english: [
  				'English-Light',
  				'Helvetica Neue',
  				'Arial',
  				'sans-serif'
  			],
  			'english-bold': [
  				'English-Bold',
  				'Helvetica Neue',
  				'Arial',
  				'sans-serif'
  			],
  			'english-medium': [
  				'English-Medium',
  				'Helvetica Neue',
  				'Arial',
  				'sans-serif'
  			]
  		},
  		fontSize: {
  			xxs: [
  				'10px',
  				'12px'
  			],
  			xs: [
  				'12px',
  				'18px'
  			],
  			sm: [
  				'14px',
  				'20px'
  			],
  			md: [
  				'16px',
  				'22px'
  			],
  			lg: '18px',
  			xl: '20px',
  			'2xl': '24px',
  			'3xl': '28px'
  		},
  		colors: {
  			'122': {
  				'50': 'var(--csk-122-50)',
  				'100': 'var(--csk-122-100)',
  				'200': 'var(--csk-122-200)',
  				'300': 'var(--csk-122-300)',
  				'400': 'var(--csk-122-400)',
  				'500': 'var(--csk-122-500)',
  				'600': 'var(--csk-122-600)',
  				'700': 'var(--csk-122-700)',
  				'800': 'var(--csk-122-800)',
  				'900': 'var(--csk-122-900)',
  				'950': 'var(--csk-122-950)'
  			},
  			base: {
  				white: '#FFFFFF',
  				black: '#000000'
  			},
  			primary: {
  				'50': '#F2F9F9',
  				'100': '#DDEDF0',
  				'200': '#BFDDE2',
  				'300': '#7EB9C4',
  				'400': '#5F9AA5',
  				hover: '#F9FAFB',
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				'500': '#344054',
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			text: {
  				primary: {
  					'900': '#101828'
  				}
  			},
  			gray: {
  				'50': '#F6F6F6',
  				'100': '#E7E7E7',
  				'200': '#D1D1D1',
  				'300': '#888888',
  				'400': '#5D5D5D',
  				'500': '#3D3D3D'
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			e26: {
  				'50': 'var(--csk-e26-50)',
  				'100': 'var(--csk-e26-100)',
  				'200': 'var(--csk-e26-200)',
  				'300': 'var(--csk-e26-300)',
  				'400': 'var(--csk-e26-400)',
  				'500': 'var(--csk-e26-500)',
  				'600': 'var(--csk-e26-600)',
  				'700': 'var(--csk-e26-700)',
  				'800': 'var(--csk-e26-800)',
  				'900': 'var(--csk-e26-900)',
  				'950': 'var(--csk-e26-950)'
  			},
  			'7cb': {
  				'50': 'var(--csk-7cb-50)',
  				'100': 'var(--csk-7cb-100)',
  				'200': 'var(--csk-7cb-200)',
  				'300': 'var(--csk-7cb-300)',
  				'400': 'var(--csk-7cb-400)',
  				'500': 'var(--csk-7cb-500)',
  				'600': 'var(--csk-7cb-600)',
  				'700': 'var(--csk-7cb-700)',
  				'800': 'var(--csk-7cb-800)',
  				'900': 'var(--csk-7cb-900)',
  				'950': 'var(--csk-7cb-950)'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  plugins: [
    require('tailwindcss-rtl'),
      require("tailwindcss-animate")
],
} satisfies Config;
