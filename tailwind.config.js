/** Same theme as the original index.html (Tailwind CDN v3 config). */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.js'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#1E3A8A', light: '#3B82F6', dark: '#172554' },
        secondary: { DEFAULT: '#F59E0B', hover: '#D97706' },
        neutral: { 50: '#F9FAFB', 100: '#F3F4F6', 200: '#E5E7EB', 800: '#1F2937', 900: '#111827' },
      },
      fontFamily: { cairo: ['var(--font-cairo)', 'Cairo', 'sans-serif'] },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        glow: '0 0 15px rgba(245, 158, 11, 0.3)',
      },
    },
  },
  plugins: [],
};
