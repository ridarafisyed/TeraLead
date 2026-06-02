import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefcf9',
          100: '#d7f7ef',
          500: '#0f8d77',
          600: '#0d6f60',
          900: '#133c38'
        },
        ink: {
          50: '#f7f8f7',
          500: '#4f5e5a',
          900: '#18211f',
          950: '#0d1312'
        },
        sand: {
          100: '#fff8ef',
          200: '#f6eddc',
          300: '#ecdab5'
        },
        ember: {
          300: '#f4b184',
          500: '#e26f44',
          700: '#a94729'
        }
      }
    }
  },
  plugins: []
} satisfies Config;
