/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        goa: {
          green: {
            DEFAULT: '#062C20',
            dark: '#042016',
            medium: '#0A3C2C',
            light: '#0D523C',
            accent: '#117A58',
          },
          cream: {
            DEFAULT: '#FBF9F4',
            dark: '#E2DCBE',
            medium: '#F4F0E4',
            light: '#FDFCF7',
          },
          yellow: {
            DEFAULT: '#FFDE4D',
            dark: '#E5C43B',
          },
          pink: {
            DEFAULT: '#FF3366',
            dark: '#D62050',
          },
          orange: {
            DEFAULT: '#FF7F3E',
            dark: '#E06222',
          }
        }
      },
      fontFamily: {
        heading: ['Outfit', 'Space Grotesk', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}

