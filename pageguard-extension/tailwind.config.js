/** @type {import('tailwindcss').Config} */
export default {
  content: ['./popup.html', './index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pg: {
          email: '#2563eb',
          ssn: '#dc2626',
          'credit-card': '#7c3aed',
          phone: '#059669',
        },
      },
    },
  },
  plugins: [],
};
