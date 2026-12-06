/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        mist: '#f7f5fb',
        ink: '#4d4a70',
        lagoon: {
          DEFAULT: '#8580ad',
          dark: '#69658f',
          soft: '#ece9f5',
        },
        dusk: {
          DEFAULT: '#b7accb',
          soft: '#f2eef8',
        },
        sun: {
          DEFAULT: '#e8cf93',
          soft: '#fbf5e8',
        },
        alert: {
          DEFAULT: '#c95f70',
          soft: '#fcebed',
        },
      },
    },
  },
  plugins: [],
};
