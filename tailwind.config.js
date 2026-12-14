/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#101B35',
          50: '#EEF1F8',
          100: '#D5DCEB',
          700: '#1A2B52',
          800: '#142242',
          900: '#101B35',
          950: '#0A1224',
        },
        royal: {
          DEFAULT: '#315EF5',
          50: '#EDF2FE',
          100: '#DAE4FD',
          500: '#315EF5',
          600: '#244CE0',
          700: '#1C3CC0',
        },
        emeraldBrand: {
          DEFAULT: '#16A36A',
          50: '#EBF9F2',
          100: '#D0F2E2',
          500: '#16A36A',
          600: '#118756',
        },
        canvas: '#F5F7FB',
        ink: '#19243A',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(16, 27, 53, 0.06), 0 1px 2px -1px rgba(16, 27, 53, 0.04)',
        elevated: '0 10px 25px -5px rgba(16, 27, 53, 0.08), 0 4px 10px -4px rgba(16, 27, 53, 0.04)',
      },
    },
  },
  plugins: [],
};
